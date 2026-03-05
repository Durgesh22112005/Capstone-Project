// src/main/java/com/uyir/emergency/websocket/WebSocketBroadcastService.java
package com.uyir.emergency.websocket;

import com.uyir.emergency.dto.TrackingMessageDTO;
import com.uyir.emergency.model.EmergencyCase;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class WebSocketBroadcastService {

    private final SimpMessagingTemplate messagingTemplate;

    // ── Channel constants ──────────────────────────────────────
    private static final String CASE_TOPIC   = "/topic/tracking/";     // + caseId
    private static final String GLOBAL_TOPIC = "/topic/admin/cases";   // admin board

    /**
     * Broadcast a full tracking update to all subscribers of a case channel.
     * Frontend subscribes to: /topic/tracking/{caseId}
     */
    public void broadcastCaseUpdate(TrackingMessageDTO message) {
        String destination = CASE_TOPIC + message.getCaseId();
        messagingTemplate.convertAndSend(destination, message);
        log.debug("WS broadcast → {} | status={} | ambLat={} ambLng={}",
                  destination, message.getStatus(),
                  message.getAmbulanceLat(), message.getAmbulanceLng());
    }

    /**
     * Shorthand: broadcast only a status change (no GPS update).
     */
    public void broadcastStatusChange(EmergencyCase ec, String status) {
        TrackingMessageDTO msg = TrackingMessageDTO.builder()
                .caseId(ec.getId())
                .status(status)
                .patientLat(ec.getPatientLatitude().doubleValue())
                .patientLng(ec.getPatientLongitude().doubleValue())
                .hospitalName(ec.getHospital() != null ? ec.getHospital().getName() : null)
                .hospitalLat(ec.getHospital() != null ? ec.getHospital().getLatitude().doubleValue() : null)
                .hospitalLng(ec.getHospital() != null ? ec.getHospital().getLongitude().doubleValue() : null)
                .driverName(ec.getAmbulance() != null ? ec.getAmbulance().getDriver().getFullName() : null)
                .driverPhone(ec.getAmbulance() != null ? ec.getAmbulance().getDriver().getPhone() : null)
                .etaMinutes(ec.getEstimatedEtaMin())
                .timestamp(System.currentTimeMillis())
                .message("Case status updated to: " + status)
                .build();

        broadcastCaseUpdate(msg);

        // Also notify admin board
        messagingTemplate.convertAndSend(GLOBAL_TOPIC, msg);
    }

    /**
     * Broadcast ambulance live GPS to all tracking subscribers of a case.
     * Called every ~5–10 seconds from AmbulanceLocationController.
     */
    public void broadcastAmbulanceLocation(Long caseId, Double lat, Double lng,
                                           String status, Integer etaMinutes) {
        TrackingMessageDTO msg = TrackingMessageDTO.builder()
                .caseId(caseId)
                .status(status)
                .ambulanceLat(lat)
                .ambulanceLng(lng)
                .etaMinutes(etaMinutes)
                .timestamp(System.currentTimeMillis())
                .build();

        broadcastCaseUpdate(msg);
    }
}
