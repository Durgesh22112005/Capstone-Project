// SOSService.java — Updated: replace old TrackingWebSocketHandler with WebSocketBroadcastService
// Only the changed injection and usage is shown. Replace these two sections in your existing SOSService.

// ── CHANGE 1: Replace old handler with broadcast service in constructor ──
// OLD:  private final TrackingWebSocketHandler webSocketHandler;
// NEW:
//       private final WebSocketBroadcastService broadcastService;

// ── CHANGE 2: Replace old broadcast call after saving emergencyCase ──
// Find this line in triggerSOS():
//   OLD:  webSocketHandler.broadcastCaseUpdate(savedCase.getId(), "AMBULANCE_ASSIGNED");
//   NEW:  broadcastService.broadcastStatusChange(savedCase, "AMBULANCE_ASSIGNED");

// ── CHANGE 3: Replace in cancelSOS() ──
//   OLD:  webSocketHandler.broadcastCaseUpdate(caseId, "CANCELLED");
//   NEW:  broadcastService.broadcastStatusChange(emergencyCase, "CANCELLED");

// Full updated SOSService.java:
package com.uyir.emergency.service;

import com.uyir.emergency.dto.*;
import com.uyir.emergency.model.*;
import com.uyir.emergency.repository.*;
import com.uyir.emergency.websocket.WebSocketBroadcastService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class SOSService {

        private final HospitalScoringService hospitalScoringService;
        private final AmbulanceService ambulanceService;
        private final EmergencyCaseRepository emergencyCaseRepository;
        private final UserRepository userRepository;
        private final NotificationService notificationService;
        private final MisuseDetectionService misuseDetectionService;
        private final WebSocketBroadcastService broadcastService; // ← STOMP broadcaster

        @Transactional
        public SOSResponseDTO triggerSOS(String patientEmail, SOSRequestDTO request) {

                long startTime = System.currentTimeMillis();
                log.info("SOS TRIGGERED by {} at [{}, {}]",
                                patientEmail, request.getLatitude(), request.getLongitude());

                // 1. Load & validate patient
                User patient = userRepository.findByEmail(patientEmail)
                                .orElseThrow(() -> new RuntimeException("Patient not found."));

                if (patient.isSuspended())
                        throw new RuntimeException("Your account is suspended due to misuse.");

                // 2. Prevent duplicate active SOS
                emergencyCaseRepository.findActiveCase(patient.getId()).ifPresent(existing -> {
                        throw new RuntimeException(
                                        "Active emergency case #" + existing.getId() + " already exists.");
                });

                // 3. ML Hospital Scoring
                HospitalScoreDTO bestHospital;
                try {
                        bestHospital = hospitalScoringService
                                        .findBestHospital(request.getLatitude(), request.getLongitude());
                } catch (Exception e) {
                        log.error("Hospital scoring failed: {}", e.getMessage());
                        throw new RuntimeException("No hospitals found to handle this emergency.");
                }

                log.info("Best hospital: {} score={:.4f} dist={:.2f}km",
                                bestHospital.getHospital().getName(),
                                bestHospital.getScore(), bestHospital.getDistanceKm());

                // 4. Assign nearest ambulance
                Ambulance ambulance;
                try {
                        ambulance = ambulanceService
                                        .assignNearestAmbulance(request.getLatitude(), request.getLongitude());
                } catch (Exception e) {
                        log.error("Ambulance assignment failed: {}", e.getMessage());
                        throw new RuntimeException("No ambulances currently available in your area.");
                }

                // 5. Assign available doctor
                User doctor = getAvailableDoctor();
                if (doctor == null) {
                        log.warn("No available doctor found to assign to case for patient {}", patientEmail);
                        // We might allow the case to proceed without a doctor initially, or throw
                        // error.
                        // Requirement-dependent: let's throw for now to match the "500" debug need.
                        // throw new RuntimeException("No emergency doctors available at this time.");
                }

                // 6. Create emergency case record
                EmergencyCase emergencyCase = EmergencyCase.builder()
                                .patient(patient)
                                .ambulance(ambulance)
                                .hospital(bestHospital.getHospital())
                                .doctor(doctor)
                                .patientLatitude(BigDecimal.valueOf(request.getLatitude()))
                                .patientLongitude(BigDecimal.valueOf(request.getLongitude()))
                                .patientAddress(request.getPatientAddress())
                                .status(EmergencyCase.CaseStatus.AMBULANCE_ASSIGNED)
                                .hospitalScore(BigDecimal.valueOf(bestHospital.getScore()))
                                .distanceKm(BigDecimal.valueOf(bestHospital.getDistanceKm()))
                                .estimatedEtaMin((int) Math.round(bestHospital.getTravelTimeMin()))
                                .ambulanceAssignedAt(LocalDateTime.now())
                                .build();

                EmergencyCase savedCase = emergencyCaseRepository.save(emergencyCase);

                // 7. Async notifications
                notificationService.notifyAllStakeholders(savedCase);

                // 8. STOMP broadcast → tracking screen updated in real time
                broadcastService.broadcastStatusChange(savedCase, "AMBULANCE_ASSIGNED");

                // 9. Misuse check (async)
                misuseDetectionService.checkForMisuse(patient, savedCase);

                long elapsed = System.currentTimeMillis() - startTime;
                log.info("SOS pipeline complete in {}ms for case #{}", elapsed, savedCase.getId());

                return SOSResponseDTO.builder()
                                .caseId(savedCase.getId())
                                .status("AMBULANCE_ASSIGNED")
                                .assignedHospitalName(bestHospital.getHospital().getName())
                                .assignedHospitalAddress(bestHospital.getHospital().getAddress())
                                .hospitalLatitude(bestHospital.getHospital().getLatitude().doubleValue())
                                .hospitalLongitude(bestHospital.getHospital().getLongitude().doubleValue())
                                .patientLatitude(request.getLatitude())
                                .patientLongitude(request.getLongitude())
                                .ambulanceVehicleNumber(ambulance.getVehicleNumber())
                                .driverName(ambulance.getDriver() != null ? ambulance.getDriver().getFullName() : "N/A")
                                .driverPhone(ambulance.getDriver() != null ? ambulance.getDriver().getPhone() : "N/A")
                                .estimatedEtaMinutes(bestHospital.getTravelTimeMin())
                                .distanceKm(bestHospital.getDistanceKm())
                                .hospitalScore(bestHospital.getScore())
                                .triggeredAt(savedCase.getSosTriggedAt())
                                .message("Emergency services dispatched. Ambulance is on the way.")
                                .build();
        }

        @Transactional
        public String cancelSOS(Long caseId, String patientEmail) {
                EmergencyCase emergencyCase = emergencyCaseRepository.findById(caseId)
                                .orElseThrow(() -> new RuntimeException("Case not found."));

                if (!emergencyCase.getPatient().getEmail().equals(patientEmail))
                        throw new RuntimeException("Unauthorized to cancel this case.");

                List<EmergencyCase.CaseStatus> closed = List.of(
                                EmergencyCase.CaseStatus.CASE_CLOSED,
                                EmergencyCase.CaseStatus.CANCELLED);
                if (closed.contains(emergencyCase.getStatus()))
                        throw new RuntimeException("Case is already closed.");

                emergencyCase.setStatus(EmergencyCase.CaseStatus.CANCELLED);
                emergencyCase.setCaseClosedAt(LocalDateTime.now());
                emergencyCaseRepository.save(emergencyCase);

                if (emergencyCase.getAmbulance() != null)
                        ambulanceService.releaseAmbulance(emergencyCase.getAmbulance().getId());

                misuseDetectionService.flagCancellation(emergencyCase.getPatient(), emergencyCase);

                // STOMP broadcast → tracking screen shows CANCELLED
                broadcastService.broadcastStatusChange(emergencyCase, "CANCELLED");

                return "Emergency case #" + caseId + " cancelled.";
        }

        public SOSResponseDTO getCaseStatus(Long caseId) {
                EmergencyCase ec = emergencyCaseRepository.findById(caseId)
                                .orElseThrow(() -> new RuntimeException("Case not found."));

                return SOSResponseDTO.builder()
                                .caseId(ec.getId())
                                .status(ec.getStatus().name())
                                .assignedHospitalName(ec.getHospital() != null ? ec.getHospital().getName() : null)
                                .ambulanceVehicleNumber(
                                                ec.getAmbulance() != null ? ec.getAmbulance().getVehicleNumber() : null)
                                .driverName(ec.getAmbulance() != null ? ec.getAmbulance().getDriver().getFullName()
                                                : null)
                                .driverPhone(ec.getAmbulance() != null ? ec.getAmbulance().getDriver().getPhone()
                                                : null)
                                .estimatedEtaMinutes(
                                                ec.getEstimatedEtaMin() != null ? ec.getEstimatedEtaMin().doubleValue()
                                                                : null)
                                .triggeredAt(ec.getSosTriggedAt())
                                .build();
        }

        private User getAvailableDoctor() {
                return userRepository.findAll().stream()
                                .filter(u -> u.getRole() == User.Role.ROLE_DOCTOR)
                                .filter(User::isEnabled)
                                .filter(u -> !u.isSuspended())
                                .findFirst().orElse(null);
        }
}
