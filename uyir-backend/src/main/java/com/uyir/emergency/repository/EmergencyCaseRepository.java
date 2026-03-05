// src/main/java/com/uyir/emergency/repository/EmergencyCaseRepository.java
// UPDATED — add findActiveByAmbulanceId
package com.uyir.emergency.repository;

import com.uyir.emergency.model.EmergencyCase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EmergencyCaseRepository extends JpaRepository<EmergencyCase, Long> {

  Optional<EmergencyCase> findFirstByPatientIdAndStatusNotIn(Long patientId, List<EmergencyCase.CaseStatus> statuses);

  default Optional<EmergencyCase> findActiveCase(Long patientId) {
    return findFirstByPatientIdAndStatusNotIn(patientId, List.of(
        EmergencyCase.CaseStatus.CASE_CLOSED,
        EmergencyCase.CaseStatus.CANCELLED,
        EmergencyCase.CaseStatus.FALSE_ALARM));
  }

  Optional<EmergencyCase> findFirstByAmbulanceIdAndStatusNotIn(Long ambulanceId,
      List<EmergencyCase.CaseStatus> statuses);

  // Used by ambulance driver dashboard
  default Optional<EmergencyCase> findActiveByAmbulanceId(Long ambulanceId) {
    return findFirstByAmbulanceIdAndStatusNotIn(ambulanceId, List.of(
        EmergencyCase.CaseStatus.CASE_CLOSED,
        EmergencyCase.CaseStatus.CANCELLED,
        EmergencyCase.CaseStatus.FALSE_ALARM));
  }

  List<EmergencyCase> findByPatientIdOrderBySosTriggedAtDesc(Long patientId);

  List<EmergencyCase> findByHospitalIdAndStatusNotIn(
      Long hospitalId, List<EmergencyCase.CaseStatus> statuses);
}
