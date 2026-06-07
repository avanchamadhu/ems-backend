package com.ems.repository;

import com.ems.entity.Onboarding;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OnboardingRepository extends JpaRepository<Onboarding, Long> {

    List<Onboarding> findByStatus(Onboarding.OnboardingStatus status);

    List<Onboarding> findByCandidateId(Long candidateId);
}
