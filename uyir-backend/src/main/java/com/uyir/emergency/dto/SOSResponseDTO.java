package com.uyir.emergency.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SOSResponseDTO {
    private Long caseId;
    private String status;
    private String assignedHospitalName;
    private String assignedHospitalAddress;
    private Double hospitalLatitude;
    private Double hospitalLongitude;
    private Double patientLatitude;
    private Double patientLongitude;
    private String ambulanceVehicleNumber;
    private String driverName;
    private String driverPhone;
    private Double estimatedEtaMinutes;
    private Double distanceKm;
    private Double hospitalScore;
    private LocalDateTime triggeredAt;
    private String message;
}
