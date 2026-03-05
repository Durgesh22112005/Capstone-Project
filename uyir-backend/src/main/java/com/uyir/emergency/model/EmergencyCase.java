package com.uyir.emergency.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "emergency_cases")
public class EmergencyCase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "patient_id")
    private User patient;

    @ManyToOne
    @JoinColumn(name = "ambulance_id")
    private Ambulance ambulance;

    @ManyToOne
    @JoinColumn(name = "hospital_id")
    private Hospital hospital;

    @ManyToOne
    @JoinColumn(name = "doctor_id")
    private User doctor;

    @Column(precision = 10, scale = 8)
    private BigDecimal patientLatitude;

    @Column(precision = 11, scale = 8)
    private BigDecimal patientLongitude;

    private String patientAddress;

    @Enumerated(EnumType.STRING)
    private CaseStatus status;

    @Column(precision = 5, scale = 4)
    private BigDecimal hospitalScore;

    @Column(precision = 10, scale = 2)
    private BigDecimal distanceKm;

    private Integer estimatedEtaMin;

    @Builder.Default
    private LocalDateTime sosTriggedAt = LocalDateTime.now();
    private LocalDateTime ambulanceAssignedAt;
    private LocalDateTime patientPickedAt;
    private LocalDateTime hospitalReachedAt;
    private LocalDateTime caseClosedAt;

    public enum CaseStatus {
        PENDING,
        AMBULANCE_ASSIGNED,
        EN_ROUTE,
        PATIENT_PICKED,
        HOSPITAL_REACHED,
        CASE_CLOSED,
        CANCELLED,
        FALSE_ALARM
    }
}
