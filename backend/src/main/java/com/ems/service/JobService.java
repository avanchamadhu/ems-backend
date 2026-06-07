package com.ems.service;

import com.ems.entity.Job;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class JobService {

    @Autowired
    private JobRepository jobRepository;

    public List<Job> getAllJobs(String search, String status, String department) {
        Job.JobStatus jobStatus = null;
        if (status != null && !status.isBlank()) {
            try { jobStatus = Job.JobStatus.valueOf(status.toUpperCase()); } catch (Exception ignored) {}
        }
        if ((search == null || search.isBlank()) && jobStatus == null && (department == null || department.isBlank())) {
            return jobRepository.findAll();
        }
        return jobRepository.findByFilters(
                (search == null || search.isBlank()) ? null : search,
                jobStatus,
                (department == null || department.isBlank()) ? null : department);
    }

    public Job getJobById(Long id) {
        return jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", id));
    }

    public Job createJob(Job job) {
        return jobRepository.save(job);
    }

    public Job updateJob(Long id, Job updatedData) {
        Job existing = getJobById(id);
        existing.setTitle(updatedData.getTitle());
        existing.setDescription(updatedData.getDescription());
        existing.setDepartment(updatedData.getDepartment());
        existing.setLocation(updatedData.getLocation());
        existing.setJobType(updatedData.getJobType());
        existing.setExperienceRequired(updatedData.getExperienceRequired());
        existing.setSalaryRange(updatedData.getSalaryRange());
        existing.setSkillsRequired(updatedData.getSkillsRequired());
        existing.setOpenings(updatedData.getOpenings());
        existing.setStatus(updatedData.getStatus());
        existing.setClosingDate(updatedData.getClosingDate());
        return jobRepository.save(existing);
    }

    public Job closeJob(Long id) {
        Job job = getJobById(id);
        job.setStatus(Job.JobStatus.CLOSED);
        return jobRepository.save(job);
    }

    public void deleteJob(Long id) {
        if (!jobRepository.existsById(id)) {
            throw new ResourceNotFoundException("Job", "id", id);
        }
        jobRepository.deleteById(id);
    }
}
