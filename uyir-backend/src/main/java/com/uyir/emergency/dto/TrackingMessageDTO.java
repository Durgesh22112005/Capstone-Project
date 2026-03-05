// src/main/java/com/uyir/emergency/dto/TrackingMessageDTO.java
package com.uyir.emergency.dto;

import lombok.*;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TrackingMessageDTO {

    private Long    caseId;

    // Case lifecycle
    private String  status;         // SOS_TRIGGERED, EN_ROUTE, PATIENT_PICKED, ...

    // Ambulance position (live GPS)
    private Double  ambulanceLat;
    private Double  ambulanceLng;

    // Hospital position (static, sent once)
    private Double  hospitalLat;
    private Double  hospitalLng;
    private String  hospitalName;

    // Patient position (static, sent once)
    private Double  patientLat;
    private Double  patientLng;

    // Meta
    private String  driverName;
    private String  driverPhone;
    private Integer etaMinutes;
    private Long    timestamp;      // epoch ms — client uses for freshness check

    // Optional message for UI toast
    private String  message;
}
