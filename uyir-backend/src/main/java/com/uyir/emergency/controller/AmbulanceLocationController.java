// src/main/java/com/uyir/emergency/controller/AmbulanceLocationController.java
package com.uyir.emergency.controller;

import com.uyir.emergency.dto.LocationUpdateDTO;
import com.uyir.emergency.model.*;
import com.uyir.emergency.repository.*;
import com.uyir.emergency.service.AmbulanceService;
import com.uyir.emergency.websocket.WebSocketBroadcastService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.*;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/ambulance")
@RequiredArgsConstructor
public class AmbulanceLocationController {

    private final AmbulanceRepository ambulanceRepository;
    private final EmergencyCaseRepository emergencyCaseRepository;
    private final UserRepository userRepository;
    private final WebSocketBroadcastService broadcastService;
    private final AmbulanceService ambulanceService;

    // ── REST endpoint: ambulance driver pushes GPS ──────────────
    // Called by AmbulanceDashboard every 15 seconds
    @PostMapping("/update-location")
    @PreAuthorize("hasAuthority('ROLE_AMBULANCE')")
    public ResponseEntity<Map<String, String>> updateLocation(
            @Valid @RequestBody LocationUpdateDTO dto,
            @AuthenticationPrincipal UserDetails userDetails) {

        // 1. Find the ambulance owned by this driver
        User driver = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        Ambulance ambulance = ambulanceRepository.findByDriverId(driver.getId())
                .orElseThrow(() -> new RuntimeException("No ambulance assigned to driver"));

        // 2. Update ambulance GPS in DB
        ambulance.setLatitude(BigDecimal.valueOf(dto.getLatitude()));
        ambulance.setLongitude(BigDecimal.valueOf(dto.getLongitude()));
        ambulance.setLastSeenAt(LocalDateTime.now());
        ambulanceRepository.save(ambulance);

        // 3. Broadcast live position to tracking subscribers via STOMP
        if (dto.getCaseId() != null) {
            EmergencyCase ec = emergencyCaseRepository.findById(dto.getCaseId()).orElse(null);
            String caseStatus = ec != null ? ec.getStatus().name() : "EN_ROUTE";
            Integer eta = dto.getUpdatedEtaMinutes();

            broadcastService.broadcastAmbulanceLocation(
                    dto.getCaseId(), dto.getLatitude(), dto.getLongitude(),
                    caseStatus, eta);
            log.info("Ambulance GPS broadcast → case #{} | [{}, {}]",
                    dto.getCaseId(), dto.getLatitude(), dto.getLongitude());
        }

        return ResponseEntity.ok(Map.of("status", "Location updated"));
    }

    // ── REST endpoint: update ambulance case status ─────────────
    @PostMapping("/case/{caseId}/status")
    @PreAuthorize("hasAuthority('ROLE_AMBULANCE')")
    public ResponseEntity<Map<String, String>> updateCaseStatus(
            @PathVariable Long caseId,
            @RequestParam String status) {

        EmergencyCase ec = emergencyCaseRepository.findById(caseId)
                .orElseThrow(() -> new RuntimeException("Case not found"));

        EmergencyCase.CaseStatus newStatus = EmergencyCase.CaseStatus.valueOf(status);
        ec.setStatus(newStatus);

        // Set relevant timestamp milestone
        switch (newStatus) {
            case EN_ROUTE -> ec.setAmbulanceAssignedAt(LocalDateTime.now());
            case PATIENT_PICKED -> ec.setPatientPickedAt(LocalDateTime.now());
            case HOSPITAL_REACHED -> ec.setHospitalReachedAt(LocalDateTime.now());
            case CASE_CLOSED -> {
                ec.setCaseClosedAt(LocalDateTime.now());
                // Release ambulance
                if (ec.getAmbulance() != null) {
                    ambulanceService.releaseAmbulance(ec.getAmbulance().getId());
                }
            }
            default -> {
            }
        }

        emergencyCaseRepository.save(ec);

        // Broadcast status change to tracking screen via STOMP
        broadcastService.broadcastStatusChange(ec, status);
        log.info("Case #{} status updated → {}", caseId, status);

        return ResponseEntity.ok(Map.of("caseId", caseId.toString(), "status", status));
    }

    // ── REST: GET current assignment for this driver ────────────
    @GetMapping("/my-assignment")
    @PreAuthorize("hasAuthority('ROLE_AMBULANCE')")
    public ResponseEntity<?> getMyAssignment(
            @AuthenticationPrincipal UserDetails userDetails) {

        User driver = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        return ambulanceRepository.findByDriverId(driver.getId())
                .map(amb -> {
                    // Find active case for this ambulance
                    return emergencyCaseRepository
                            .findActiveByAmbulanceId(amb.getId())
                            .map(ResponseEntity::ok)
                            .orElse(ResponseEntity.ok(null));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ── REST: set driver availability ───────────────────────────
    @PostMapping("/status")
    @PreAuthorize("hasAuthority('ROLE_AMBULANCE')")
    public ResponseEntity<Map<String, String>> setStatus(
            @RequestParam String status,
            @AuthenticationPrincipal UserDetails userDetails) {

        User driver = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        Ambulance amb = ambulanceRepository.findByDriverId(driver.getId())
                .orElseThrow(() -> new RuntimeException("No ambulance assigned"));

        amb.setStatus(Ambulance.Status.valueOf(status));
        ambulanceRepository.save(amb);

        return ResponseEntity.ok(Map.of("status", status));
    }
}
