package com.ems.service;

import com.ems.entity.Candidate;
import com.ems.entity.Employee;
import com.ems.entity.Interview;
import com.ems.entity.Job;
import com.ems.exception.BadRequestException;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class InterviewService {

    @Autowired private InterviewRepository interviewRepository;
    @Autowired private CandidateRepository candidateRepository;
    @Autowired private JobRepository jobRepository;
    @Autowired private EmployeeRepository employeeRepository;
    @Autowired private EmailService emailService;

    public List<Interview> getAllInterviews(String search, String status) {
        Interview.InterviewStatus interviewStatus = null;
        if (status != null && !status.isBlank()) {
            try { interviewStatus = Interview.InterviewStatus.valueOf(status.toUpperCase()); }
            catch (Exception ignored) {}
        }
        if ((search == null || search.isBlank()) && interviewStatus == null) {
            return interviewRepository.findAll();
        }
        return interviewRepository.findByFilters(
                (search == null || search.isBlank()) ? null : search,
                interviewStatus);
    }

    public Interview getInterviewById(Long id) {
        return interviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Interview", "id", id));
    }

    public Interview scheduleInterview(Interview interview) {
        // Null-safety checks
        if (interview.getCandidate() == null || interview.getCandidate().getId() == null) {
            throw new BadRequestException("Candidate is required");
        }
        if (interview.getJob() == null || interview.getJob().getId() == null) {
            throw new BadRequestException("Job is required");
        }

        Candidate candidate = candidateRepository.findById(interview.getCandidate().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Candidate", "id",
                        interview.getCandidate().getId()));
        Job job = jobRepository.findById(interview.getJob().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id",
                        interview.getJob().getId()));

        interview.setCandidate(candidate);
        interview.setJob(job);

        if (interview.getInterviewer() != null && interview.getInterviewer().getId() != null) {
            Employee interviewer = employeeRepository.findById(
                    interview.getInterviewer().getId()).orElse(null);
            interview.setInterviewer(interviewer);
        }

        Interview saved = interviewRepository.save(interview);

        // Update candidate status
        candidate.setStatus(Candidate.CandidateStatus.INTERVIEW_SCHEDULED);
        candidateRepository.save(candidate);

        // Email is non-blocking — EmailService handles failures gracefully
        emailService.sendInterviewScheduledEmail(
                candidate.getEmail(),
                candidate.getFirstName() + " " + candidate.getLastName(),
                job.getTitle(),
                saved.getInterviewDate() != null ? saved.getInterviewDate().toString() : "TBD",
                saved.getInterviewType() != null ? saved.getInterviewType().name() : "PHONE");

        return saved;
    }

    public Interview updateInterview(Long id, Interview updatedData) {
        Interview existing = getInterviewById(id);
        existing.setInterviewDate(updatedData.getInterviewDate());
        if (updatedData.getInterviewType() != null) existing.setInterviewType(updatedData.getInterviewType());
        if (updatedData.getRound() != null) existing.setRound(updatedData.getRound());
        if (updatedData.getStatus() != null) existing.setStatus(updatedData.getStatus());
        existing.setFeedback(updatedData.getFeedback());
        existing.setRating(updatedData.getRating());
        if (updatedData.getResult() != null) existing.setResult(updatedData.getResult());
        if (updatedData.getInterviewer() != null && updatedData.getInterviewer().getId() != null) {
            employeeRepository.findById(updatedData.getInterviewer().getId())
                    .ifPresent(existing::setInterviewer);
        }
        return interviewRepository.save(existing);
    }

    public void deleteInterview(Long id) {
        if (!interviewRepository.existsById(id)) {
            throw new ResourceNotFoundException("Interview", "id", id);
        }
        interviewRepository.deleteById(id);
    }
}
