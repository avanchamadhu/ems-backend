package com.ems.controller;

import com.ems.dto.ApiResponse;
import com.ems.entity.Interview;
import com.ems.service.InterviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/interviews")
@Tag(name = "Interviews", description = "Interview scheduling and management APIs")
public class InterviewController {

    @Autowired
    private InterviewService interviewService;

    @GetMapping
    @Operation(summary = "Get all interviews with optional filters")
    public ResponseEntity<ApiResponse<List<Interview>>> getAllInterviews(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(ApiResponse.success(interviewService.getAllInterviews(search, status)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get interview by ID")
    public ResponseEntity<ApiResponse<Interview>> getInterviewById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(interviewService.getInterviewById(id)));
    }

    @PostMapping
    @Operation(summary = "Schedule a new interview")
    public ResponseEntity<ApiResponse<Interview>> scheduleInterview(@RequestBody Interview interview) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Interview scheduled successfully",
                        interviewService.scheduleInterview(interview)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update interview details")
    public ResponseEntity<ApiResponse<Interview>> updateInterview(
            @PathVariable Long id, @RequestBody Interview interview) {
        return ResponseEntity.ok(ApiResponse.success("Interview updated successfully",
                interviewService.updateInterview(id, interview)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete interview")
    public ResponseEntity<ApiResponse<Void>> deleteInterview(@PathVariable Long id) {
        interviewService.deleteInterview(id);
        return ResponseEntity.ok(ApiResponse.success("Interview deleted successfully", null));
    }
}
