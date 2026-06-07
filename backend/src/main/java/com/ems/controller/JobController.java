package com.ems.controller;

import com.ems.dto.ApiResponse;
import com.ems.entity.Job;
import com.ems.service.JobService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@Tag(name = "Jobs", description = "Job posting management APIs")
public class JobController {

    @Autowired
    private JobService jobService;

    @GetMapping
    @Operation(summary = "Get all jobs with optional filters")
    public ResponseEntity<ApiResponse<List<Job>>> getAllJobs(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String department) {
        return ResponseEntity.ok(ApiResponse.success(jobService.getAllJobs(search, status, department)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get job by ID")
    public ResponseEntity<ApiResponse<Job>> getJobById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(jobService.getJobById(id)));
    }

    @PostMapping
    @Operation(summary = "Create a new job posting")
    public ResponseEntity<ApiResponse<Job>> createJob(@Valid @RequestBody Job job) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Job created successfully", jobService.createJob(job)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update job posting")
    public ResponseEntity<ApiResponse<Job>> updateJob(@PathVariable Long id, @RequestBody Job job) {
        return ResponseEntity.ok(ApiResponse.success("Job updated successfully", jobService.updateJob(id, job)));
    }

    @PatchMapping("/{id}/close")
    @Operation(summary = "Close a job posting")
    public ResponseEntity<ApiResponse<Job>> closeJob(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Job closed", jobService.closeJob(id)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete job posting")
    public ResponseEntity<ApiResponse<Void>> deleteJob(@PathVariable Long id) {
        jobService.deleteJob(id);
        return ResponseEntity.ok(ApiResponse.success("Job deleted successfully", null));
    }
}
