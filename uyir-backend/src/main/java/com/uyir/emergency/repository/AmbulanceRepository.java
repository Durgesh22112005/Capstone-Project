// src/main/java/com/uyir/emergency/repository/AmbulanceRepository.java
// UPDATED — add findByDriverId and findActiveByAmbulanceId
package com.uyir.emergency.repository;

import com.uyir.emergency.model.Ambulance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AmbulanceRepository extends JpaRepository<Ambulance, Long> {

    Optional<Ambulance> findByDriverId(Long driverId);

    @Query(value = """
            SELECT a.* FROM ambulances a
            WHERE a.status = 'AVAILABLE'
              AND a.is_active = TRUE
              AND a.latitude IS NOT NULL
              AND a.longitude IS NOT NULL
            ORDER BY (
                6371 * ACOS(
                    CASE
                        WHEN (COS(RADIANS(:lat)) * COS(RADIANS(a.latitude)) *
                             COS(RADIANS(a.longitude) - RADIANS(:lng)) +
                             SIN(RADIANS(:lat)) * SIN(RADIANS(a.latitude))) > 1 THEN 1
                        WHEN (COS(RADIANS(:lat)) * COS(RADIANS(a.latitude)) *
                             COS(RADIANS(a.longitude) - RADIANS(:lng)) +
                             SIN(RADIANS(:lat)) * SIN(RADIANS(a.latitude))) < -1 THEN -1
                        ELSE (COS(RADIANS(:lat)) * COS(RADIANS(a.latitude)) *
                             COS(RADIANS(a.longitude) - RADIANS(:lng)) +
                             SIN(RADIANS(:lat)) * SIN(RADIANS(a.latitude)))
                    END
                )
            ) ASC
            LIMIT 1
            """, nativeQuery = true)
    List<Ambulance> findNearestAvailableAmbulance(
            @Param("lat") double lat,
            @Param("lng") double lng);
}
