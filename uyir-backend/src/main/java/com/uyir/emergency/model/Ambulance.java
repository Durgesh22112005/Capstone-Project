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
@Table(name = "ambulances")
public class Ambulance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String vehicleNumber;

    @OneToOne
    @JoinColumn(name = "driver_id")
    private User driver;

    @Column(precision = 10, scale = 8)
    private BigDecimal latitude;

    @Column(precision = 11, scale = 8)
    private BigDecimal longitude;

    @Enumerated(EnumType.STRING)
    private Status status;

    private LocalDateTime lastSeenAt;
    private boolean isActive = true;

    public enum Status {
        AVAILABLE,
        DISPATCHED,
        EN_ROUTE,
        ON_MISSION,
        RETURNING,
        MAINTENANCE,
        OFFLINE
    }
}
