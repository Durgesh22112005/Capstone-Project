package com.uyir.emergency.service;

import com.uyir.emergency.model.EmergencyCase;
import com.uyir.emergency.model.User;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class MisuseDetectionService {

    public void checkForMisuse(User patient, EmergencyCase savedCase) {
        log.info("Checking for misuse for patient: {}", patient.getEmail());
    }

    public void flagCancellation(User patient, EmergencyCase emergencyCase) {
        log.info("Flagging cancellation for patient: {}", patient.getEmail());
    }
}
