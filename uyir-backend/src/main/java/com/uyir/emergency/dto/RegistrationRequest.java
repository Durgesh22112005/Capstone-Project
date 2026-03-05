package com.uyir.emergency.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RegistrationRequest {
    private String email;
    private String password;
    private String fullName;
    private String phone;
    private String role; // e.g., "ROLE_PATIENT"
}
