package com.ems.service;

import com.ems.entity.Candidate;
import com.ems.entity.Employee;
import com.ems.entity.Onboarding;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class OnboardingService {

    @Autowired
    private OnboardingRepository onboardingRepository;

    @Autowired
    private CandidateRepository candidateRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    public List<Onboarding> getAllOnboarding(String status) {
        if (status != null && !status.isBlank()) {
            try {
                return onboardingRepository.findByStatus(Onboarding.OnboardingStatus.valueOf(status.toUpperCase()));
            } catch (Exception ignored) {}
        }
        return onboardingRepository.findAll();
    }

    public Onboarding getOnboardingById(Long id) {
        return onboardingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Onboarding", "id", id));
    }

    public Onboarding createOnboarding(Onboarding onboarding) {
        Candidate candidate = candidateRepository.findById(onboarding.getCandidate().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Candidate", "id", onboarding.getCandidate().getId()));
        onboarding.setCandidate(candidate);

        if (onboarding.getEmployee() != null && onboarding.getEmployee().getId() != null) {
            Employee emp = employeeRepository.findById(onboarding.getEmployee().getId()).orElse(null);
            onboarding.setEmployee(emp);
        }
        return onboardingRepository.save(onboarding);
    }

    public Onboarding updateOnboarding(Long id, Onboarding updatedData) {
        Onboarding existing = getOnboardingById(id);
        existing.setJoiningDate(updatedData.getJoiningDate());
        existing.setDocumentsSubmitted(updatedData.getDocumentsSubmitted());
        existing.setLaptopAssigned(updatedData.getLaptopAssigned());
        existing.setEmailCreated(updatedData.getEmailCreated());
        existing.setIdCardIssued(updatedData.getIdCardIssued());
        existing.setOrientationCompleted(updatedData.getOrientationCompleted());
        existing.setTrainingCompleted(updatedData.getTrainingCompleted());
        existing.setRemarks(updatedData.getRemarks());

        // Auto-calculate status
        boolean allDone = Boolean.TRUE.equals(updatedData.getDocumentsSubmitted())
                && Boolean.TRUE.equals(updatedData.getLaptopAssigned())
                && Boolean.TRUE.equals(updatedData.getEmailCreated())
                && Boolean.TRUE.equals(updatedData.getIdCardIssued())
                && Boolean.TRUE.equals(updatedData.getOrientationCompleted())
                && Boolean.TRUE.equals(updatedData.getTrainingCompleted());

        boolean anyDone = Boolean.TRUE.equals(updatedData.getDocumentsSubmitted())
                || Boolean.TRUE.equals(updatedData.getLaptopAssigned())
                || Boolean.TRUE.equals(updatedData.getEmailCreated());

        if (allDone) existing.setStatus(Onboarding.OnboardingStatus.COMPLETED);
        else if (anyDone) existing.setStatus(Onboarding.OnboardingStatus.IN_PROGRESS);
        else existing.setStatus(Onboarding.OnboardingStatus.PENDING);

        if (updatedData.getEmployee() != null && updatedData.getEmployee().getId() != null) {
            employeeRepository.findById(updatedData.getEmployee().getId())
                    .ifPresent(existing::setEmployee);
        }
        return onboardingRepository.save(existing);
    }

    public void deleteOnboarding(Long id) {
        if (!onboardingRepository.existsById(id)) {
            throw new ResourceNotFoundException("Onboarding", "id", id);
        }
        onboardingRepository.deleteById(id);
    }
}
