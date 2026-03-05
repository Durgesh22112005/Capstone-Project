package com.uyir.emergency.repository;

import com.uyir.emergency.model.Ambulance;
import com.uyir.emergency.model.User;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("test")
public class AmbulanceRepositoryTest {

    @Autowired
    private AmbulanceRepository ambulanceRepository;

    @Autowired
    private TestEntityManager entityManager;

    @Test
    public void testFindNearestAvailableAmbulance() {
        // Given
        Ambulance a1 = Ambulance.builder()
                .vehicleNumber("AMB-001")
                .status(Ambulance.Status.AVAILABLE)
                .isActive(true)
                .latitude(BigDecimal.valueOf(12.9716))
                .longitude(BigDecimal.valueOf(77.5946)) // Bangalore center
                .build();

        Ambulance a2 = Ambulance.builder()
                .vehicleNumber("AMB-002")
                .status(Ambulance.Status.AVAILABLE)
                .isActive(true)
                .latitude(BigDecimal.valueOf(13.0827))
                .longitude(BigDecimal.valueOf(80.2707)) // Chennai (further)
                .build();

        entityManager.persist(a1);
        entityManager.persist(a2);
        entityManager.flush();

        // When (Patient at Bangalore)
        List<Ambulance> results = ambulanceRepository.findNearestAvailableAmbulance(12.9716, 77.5946);

        // Then
        assertThat(results).isNotEmpty();
        assertThat(results.get(0).getVehicleNumber()).isEqualTo("AMB-001");
    }
}
