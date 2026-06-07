package com.ems.service;

import com.ems.entity.*;
import com.ems.exception.BadRequestException;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class OfferService {

    @Autowired private OfferRepository offerRepository;
    @Autowired private CandidateRepository candidateRepository;
    @Autowired private JobRepository jobRepository;
    @Autowired private OnboardingRepository onboardingRepository;

    public List<Offer> getAllOffers(String status) {
        if (status != null && !status.isBlank()) {
            try {
                return offerRepository.findByStatus(Offer.OfferStatus.valueOf(status.toUpperCase()));
            } catch (Exception ignored) {}
        }
        return offerRepository.findAll();
    }

    public Offer getOfferById(Long id) {
        return offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offer", "id", id));
    }

    public Offer createOffer(Offer offer) {
        Candidate candidate = candidateRepository.findById(offer.getCandidate().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Candidate", "id",
                        offer.getCandidate().getId()));
        Job job = jobRepository.findById(offer.getJob().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id",
                        offer.getJob().getId()));
        offer.setCandidate(candidate);
        offer.setJob(job);
        offer.setStatus(Offer.OfferStatus.DRAFT);
        return offerRepository.save(offer);
    }

    public Offer updateOffer(Long id, Offer updatedData) {
        Offer existing = getOfferById(id);
        if (existing.getStatus() != Offer.OfferStatus.DRAFT) {
            throw new BadRequestException("Only DRAFT offers can be edited");
        }
        existing.setOfferedSalary(updatedData.getOfferedSalary());
        existing.setJoiningDate(updatedData.getJoiningDate());
        existing.setExpiryDate(updatedData.getExpiryDate());
        existing.setRemarks(updatedData.getRemarks());
        return offerRepository.save(existing);
    }

    public Offer sendOffer(Long id) {
        Offer offer = getOfferById(id);
        if (offer.getStatus() != Offer.OfferStatus.DRAFT) {
            throw new BadRequestException("Only DRAFT offers can be sent");
        }
        offer.setStatus(Offer.OfferStatus.SENT);
        Candidate candidate = offer.getCandidate();
        candidate.setStatus(Candidate.CandidateStatus.OFFERED);
        candidateRepository.save(candidate);
        return offerRepository.save(offer);
    }

    public Offer acceptOffer(Long id) {
        Offer offer = getOfferById(id);
        if (offer.getStatus() != Offer.OfferStatus.SENT) {
            throw new BadRequestException("Only SENT offers can be accepted");
        }
        offer.setStatus(Offer.OfferStatus.ACCEPTED);
        Candidate candidate = offer.getCandidate();
        candidate.setStatus(Candidate.CandidateStatus.JOINED);
        candidateRepository.save(candidate);
        // Auto-create onboarding record
        Onboarding onboarding = new Onboarding();
        onboarding.setCandidate(candidate);
        onboarding.setJoiningDate(offer.getJoiningDate());
        onboarding.setStatus(Onboarding.OnboardingStatus.PENDING);
        onboardingRepository.save(onboarding);
        return offerRepository.save(offer);
    }

    public Offer rejectOffer(Long id) {
        Offer offer = getOfferById(id);
        if (offer.getStatus() != Offer.OfferStatus.SENT) {
            throw new BadRequestException("Only SENT offers can be rejected");
        }
        offer.setStatus(Offer.OfferStatus.REJECTED);
        Candidate candidate = offer.getCandidate();
        candidate.setStatus(Candidate.CandidateStatus.REJECTED);
        candidateRepository.save(candidate);
        return offerRepository.save(offer);
    }

    public void deleteOffer(Long id) {
        Offer offer = getOfferById(id);
        if (offer.getStatus() != Offer.OfferStatus.DRAFT) {
            throw new BadRequestException("Only DRAFT offers can be deleted");
        }
        offerRepository.deleteById(id);
    }
}
