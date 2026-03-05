package com.uyir.emergency.config;

import com.uyir.emergency.model.Ambulance;
import com.uyir.emergency.model.Hospital;
import com.uyir.emergency.model.User;
import com.uyir.emergency.repository.AmbulanceRepository;
import com.uyir.emergency.repository.HospitalRepository;
import com.uyir.emergency.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final AmbulanceRepository ambulanceRepository;
    private final HospitalRepository hospitalRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            seedUsers();
            seedDoctors();
            seedHospitals();
            seedAmbulances();
        }
    }

    private void seedUsers() {
        User admin = User.builder()
                .fullName("System Admin")
                .email("admin@uyir.com")
                .password(passwordEncoder.encode("admin123"))
                .role(User.Role.ROLE_ADMIN)
                .enabled(true)
                .build();
        userRepository.save(admin);

        User driver = User.builder()
                .fullName("John Driver")
                .email("driver@uyir.com")
                .password(passwordEncoder.encode("driver123"))
                .role(User.Role.ROLE_AMBULANCE)
                .enabled(true)
                .build();
        userRepository.save(driver);

        User patient = User.builder()
                .fullName("Jane Patient")
                .email("patient@uyir.com")
                .password(passwordEncoder.encode("patient123"))
                .role(User.Role.ROLE_PATIENT)
                .enabled(true)
                .build();
        userRepository.save(patient);
    }

    private void seedDoctors() {
        User doctor = User.builder()
                .fullName("Dr. Smith")
                .email("doctor@uyir.com")
                .password(passwordEncoder.encode("doctor123"))
                .role(User.Role.ROLE_DOCTOR)
                .enabled(true)
                .build();
        userRepository.save(doctor);
    }

    private void seedHospitals() {
        Hospital h1 = Hospital.builder()
                .name("City General Hospital")
                .address("123 Med St")
                .latitude(BigDecimal.valueOf(13.0827))
                .longitude(BigDecimal.valueOf(80.2707))
                .isActive(true)
                .build();
        hospitalRepository.save(h1);
    }

    private void seedAmbulances() {
        Optional<User> driver = userRepository.findByEmail("driver@uyir.com");
        if (driver.isPresent()) {
            Ambulance a1 = Ambulance.builder()
                    .vehicleNumber("TN-01-AM-1234")
                    .driver(driver.get())
                    .status(Ambulance.Status.AVAILABLE)
                    .latitude(BigDecimal.valueOf(13.0850))
                    .longitude(BigDecimal.valueOf(80.2750))
                    .isActive(true)
                    .build();
            ambulanceRepository.save(a1);
        }
    }
}
