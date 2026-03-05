package com.uyir.emergency.service;

import com.uyir.emergency.dto.HospitalScoreDTO;
import com.uyir.emergency.model.Hospital;
import com.uyir.emergency.repository.HospitalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class HospitalScoringService {

    private final HospitalRepository hospitalRepository;

    public HospitalScoreDTO findBestHospital(Double lat, Double lng) {
        List<Hospital> hospitals = hospitalRepository.findAll();
        if (hospitals.isEmpty()) {
            throw new RuntimeException("No hospitals available");
        }

        // Simple mock scoring for now: pick the first one
        Hospital best = hospitals.get(0);
        return HospitalScoreDTO.builder()
                .hospital(best)
                .score(0.95)
                .distanceKm(2.5)
                .travelTimeMin(8.0)
                .build();
    }
}
