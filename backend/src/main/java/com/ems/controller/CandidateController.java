package com.ems.controller;

import com.ems.dto.ApiResponse;
import com.ems.entity.Candidate;
import com.ems.service.CandidateService;
import com.ems.service.FileStorageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/candidates")
@Tag(name = "Candidates", description = "Candidate / resume management APIs")
public class CandidateController {

    @Autowired
    private CandidateService candidateService;

    @Autowired
    private FileStorageService fileStorageService;

    @GetMapping
    @Operation(summary = "Get all candidates with optional filters")
    public ResponseEntity<ApiResponse<List<Candidate>>> getAllCandidates(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long jobId,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(ApiResponse.success(
                candidateService.getAllCandidates(search, jobId, status)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get candidate by ID")
    public ResponseEntity<ApiResponse<Candidate>> getCandidateById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(candidateService.getCandidateById(id)));
    }

    @PostMapping(consumes = {MediaType.MULTIPART_FORM_DATA_VALUE})
    @Operation(summary = "Create candidate with optional resume upload")
    public ResponseEntity<ApiResponse<Candidate>> createCandidate(
            @RequestPart("candidate") Candidate candidate,
            @RequestPart(value = "resume", required = false) MultipartFile resume) {
        Candidate created = candidateService.createCandidate(candidate, resume);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Candidate created successfully", created));
    }

    @PutMapping(value = "/{id}", consumes = {MediaType.MULTIPART_FORM_DATA_VALUE})
    @Operation(summary = "Update candidate with optional resume upload")
    public ResponseEntity<ApiResponse<Candidate>> updateCandidate(
            @PathVariable Long id,
            @RequestPart("candidate") Candidate candidate,
            @RequestPart(value = "resume", required = false) MultipartFile resume) {
        return ResponseEntity.ok(ApiResponse.success("Candidate updated successfully",
                candidateService.updateCandidate(id, candidate, resume)));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update candidate status")
    public ResponseEntity<ApiResponse<Candidate>> updateStatus(
            @PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.success("Status updated",
                candidateService.updateStatus(id, body.get("status"))));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete candidate")
    public ResponseEntity<ApiResponse<Void>> deleteCandidate(@PathVariable Long id) {
        candidateService.deleteCandidate(id);
        return ResponseEntity.ok(ApiResponse.success("Candidate deleted successfully", null));
    }

    @GetMapping("/{id}/resume")
    @Operation(summary = "Download candidate resume")
    public ResponseEntity<Resource> downloadResume(@PathVariable Long id) throws Exception {
        Candidate candidate = candidateService.getCandidateById(id);
        if (candidate.getResumePath() == null) {
            return ResponseEntity.notFound().build();
        }
        Path filePath = fileStorageService.loadFileAsPath(candidate.getResumePath());
        Resource resource = new UrlResource(filePath.toUri());
        if (!resource.exists()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }
}
