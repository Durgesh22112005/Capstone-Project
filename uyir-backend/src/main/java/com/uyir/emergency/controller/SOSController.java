package com.uyir.emergency.controller;

import com.uyir.emergency.dto.SOSRequestDTO;
import com.uyir.emergency.dto.SOSResponseDTO;
import com.uyir.emergency.service.SOSService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/sos")
@RequiredArgsConstructor
public class SOSController {

    private static final Logger log = LoggerFactory.getLogger(SOSController.class);

    private final SOSService sosService;

    @PostMapping("/trigger")
    public ResponseEntity<SOSResponseDTO> triggerSOS(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody SOSRequestDTO request) {
        log.info("SOS Trigger requested by userDetails: {}", userDetails != null ? userDetails.getUsername() : "null");
        log.info("SOS Request Payload: {}", request);

        try {
            String email = userDetails.getUsername();
            SOSResponseDTO response = sosService.triggerSOS(email, request);
            log.info("SOS Trigger successful for user: {}", email);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("SOS Trigger failed with exception: ", e);
            throw e;
        }
    }

    @PostMapping("/cancel/{caseId}")
    public ResponseEntity<String> cancelSOS(
            @PathVariable Long caseId,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(sosService.cancelSOS(caseId, userDetails.getUsername()));
    }

    @GetMapping("/status/{caseId}")
    public ResponseEntity<SOSResponseDTO> getCaseStatus(@PathVariable Long caseId) {
        return ResponseEntity.ok(sosService.getCaseStatus(caseId));
    }
}
