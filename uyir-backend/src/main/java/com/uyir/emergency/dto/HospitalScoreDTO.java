package com.uyir.emergency.dto;

import com.uyir.emergency.model.Hospital;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HospitalScoreDTO {
    private Hospital hospital;
    private Double score;
    private Double distanceKm;
    private Double travelTimeMin;
}
