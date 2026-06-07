package com.ems.service;

import com.ems.entity.Candidate;
import com.ems.entity.Job;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.CandidateRepository;
import com.ems.repository.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@Service
public class CandidateService {

    @Autowired
    private CandidateRepository candidateRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private FileStorageService fileStorageService;

    public List<Candidate> getAllCandidates(String search, Long jobId, String status) {
        Candidate.CandidateStatus candidateStatus = null;
        if (status != null && !status.isBlank()) {
            try { candidateStatus = Candidate.CandidateStatus.valueOf(status.toUpperCase()); } catch (Exception ignored) {}
        }
        if ((search == null || search.isBlank()) && jobId == null && candidateStatus == null) {
            return candidateRepository.findAll();
        }
        return candidateRepository.findByFilters(
                (search == null || search.isBlank()) ? null : search,
                jobId, candidateStatus);
    }

    public Candidate getCandidateById(Long id) {
        return candidateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate", "id", id));
    }

    public Candidate createCandidate(Candidate candidate, MultipartFile resumeFile) {
        if (candidate.getJob() != null && candidate.getJob().getId() != null) {
            Job job = jobRepository.findById(candidate.getJob().getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Job", "id", candidate.getJob().getId()));
            candidate.setJob(job);
        }
        if (resumeFile != null && !resumeFile.isEmpty()) {
            String path = fileStorageService.storeFile(resumeFile, "resumes");
            candidate.setResumePath(path);
        }
        return candidateRepository.save(candidate);
    }

    public Candidate updateCandidate(Long id, Candidate updatedData, MultipartFile resumeFile) {
        Candidate existing = getCandidateById(id);
        existing.setFirstName(updatedData.getFirstName());
        existing.setLastName(updatedData.getLastName());
        existing.setPhone(updatedData.getPhone());
        existing.setExperience(updatedData.getExperience());
        existing.setCurrentCompany(updatedData.getCurrentCompany());
        existing.setCurrentCtc(updatedData.getCurrentCtc());
        existing.setExpectedCtc(updatedData.getExpectedCtc());
        existing.setNoticePeriod(updatedData.getNoticePeriod());
        existing.setSkills(updatedData.getSkills());
        if (updatedData.getStatus() != null) existing.setStatus(updatedData.getStatus());
        if (updatedData.getJob() != null && updatedData.getJob().getId() != null) {
            Job job = jobRepository.findById(updatedData.getJob().getId()).orElse(null);
            existing.setJob(job);
        }
        if (resumeFile != null && !resumeFile.isEmpty()) {
            if (existing.getResumePath() != null) fileStorageService.deleteFile(existing.getResumePath());
            existing.setResumePath(fileStorageService.storeFile(resumeFile, "resumes"));
        }
        return candidateRepository.save(existing);
    }

    public Candidate updateStatus(Long id, String status) {
        Candidate candidate = getCandidateById(id);
        candidate.setStatus(Candidate.CandidateStatus.valueOf(status.toUpperCase()));
        return candidateRepository.save(candidate);
    }

    public void deleteCandidate(Long id) {
        Candidate candidate = getCandidateById(id);
        if (candidate.getResumePath() != null) fileStorageService.deleteFile(candidate.getResumePath());
        candidateRepository.deleteById(id);
    }
}
