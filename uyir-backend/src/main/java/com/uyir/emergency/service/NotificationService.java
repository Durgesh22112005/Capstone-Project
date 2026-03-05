package com.uyir.emergency.service;

import com.uyir.emergency.model.EmergencyCase;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class NotificationService {

    public void notifyAllStakeholders(EmergencyCase savedCase) {
        log.info("Notifying all stakeholders for case #{}", savedCase.getId());
        // Logic for SMS, Push notifications, etc.
    }
}
