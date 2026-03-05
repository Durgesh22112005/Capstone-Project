package com.uyir.emergency.service;

import com.uyir.emergency.model.Ambulance;
import com.uyir.emergency.repository.AmbulanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AmbulanceService {

    private final AmbulanceRepository ambulanceRepository;

    public Ambulance assignNearestAmbulance(Double lat, Double lng) {
        List<Ambulance> nearest = ambulanceRepository.findNearestAvailableAmbulance(lat, lng);
        if (nearest.isEmpty()) {
            throw new RuntimeException("No ambulances available");
        }
        Ambulance amb = nearest.get(0);
        amb.setStatus(Ambulance.Status.EN_ROUTE);
        return ambulanceRepository.save(amb);
    }

    public void releaseAmbulance(Long ambulanceId) {
        ambulanceRepository.findById(ambulanceId).ifPresent(amb -> {
            amb.setStatus(Ambulance.Status.AVAILABLE);
            ambulanceRepository.save(amb);
        });
    }
}
