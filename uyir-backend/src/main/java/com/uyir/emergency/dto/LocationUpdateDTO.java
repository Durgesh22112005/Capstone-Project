// src/main/java/com/uyir/emergency/dto/LocationUpdateDTO.java
package com.uyir.emergency.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class LocationUpdateDTO {

    @NotNull
    private Long caseId;

    @NotNull
    @DecimalMin("-90.0")
    @DecimalMax("90.0")
    private Double latitude;

    @NotNull
    @DecimalMin("-180.0")
    @DecimalMax("180.0")
    private Double longitude;

    private Integer updatedEtaMinutes; // optional re-calculated ETA
}
