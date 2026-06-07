package com.ems.controller;

import com.ems.dto.ApiResponse;
import com.ems.entity.Onboarding;
import com.ems.service.OnboardingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/onboarding")
@Tag(name = "Onboarding", description = "Employee onboarding management APIs")
public class OnboardingController {

    @Autowired
    private OnboardingService onboardingService;

    @GetMapping
    @Operation(summary = "Get all onboarding records")
    public ResponseEntity<ApiResponse<List<Onboarding>>> getAllOnboarding(
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(ApiResponse.success(onboardingService.getAllOnboarding(status)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get onboarding by ID")
    public ResponseEntity<ApiResponse<Onboarding>> getOnboardingById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(onboardingService.getOnboardingById(id)));
    }

    @PostMapping
    @Operation(summary = "Create onboarding record")
    public ResponseEntity<ApiResponse<Onboarding>> createOnboarding(@RequestBody Onboarding onboarding) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Onboarding record created",
                        onboardingService.createOnboarding(onboarding)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update onboarding record")
    public ResponseEntity<ApiResponse<Onboarding>> updateOnboarding(
            @PathVariable Long id, @RequestBody Onboarding onboarding) {
        return ResponseEntity.ok(ApiResponse.success("Onboarding updated",
                onboardingService.updateOnboarding(id, onboarding)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete onboarding record")
    public ResponseEntity<ApiResponse<Void>> deleteOnboarding(@PathVariable Long id) {
        onboardingService.deleteOnboarding(id);
        return ResponseEntity.ok(ApiResponse.success("Onboarding record deleted", null));
    }
}
