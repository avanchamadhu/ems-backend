package com.ems.controller;

import com.ems.dto.ApiResponse;
import com.ems.entity.Offer;
import com.ems.service.OfferService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/offers")
@Tag(name = "Offers", description = "Offer letter management APIs")
public class OfferController {

    @Autowired
    private OfferService offerService;

    @GetMapping
    @Operation(summary = "Get all offers with optional status filter")
    public ResponseEntity<ApiResponse<List<Offer>>> getAllOffers(
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(ApiResponse.success(offerService.getAllOffers(status)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get offer by ID")
    public ResponseEntity<ApiResponse<Offer>> getOfferById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(offerService.getOfferById(id)));
    }

    @PostMapping
    @Operation(summary = "Create a new offer (DRAFT)")
    public ResponseEntity<ApiResponse<Offer>> createOffer(@RequestBody Offer offer) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Offer created successfully", offerService.createOffer(offer)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update offer details (only DRAFT offers)")
    public ResponseEntity<ApiResponse<Offer>> updateOffer(
            @PathVariable Long id, @RequestBody Offer offer) {
        return ResponseEntity.ok(ApiResponse.success("Offer updated", offerService.updateOffer(id, offer)));
    }

    @PatchMapping("/{id}/send")
    @Operation(summary = "Send offer to candidate (DRAFT → SENT)")
    public ResponseEntity<ApiResponse<Offer>> sendOffer(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Offer sent to candidate", offerService.sendOffer(id)));
    }

    @PatchMapping("/{id}/accept")
    @Operation(summary = "Accept offer (SENT → ACCEPTED, triggers onboarding)")
    public ResponseEntity<ApiResponse<Offer>> acceptOffer(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Offer accepted — onboarding initiated",
                offerService.acceptOffer(id)));
    }

    @PatchMapping("/{id}/reject")
    @Operation(summary = "Reject offer (SENT → REJECTED)")
    public ResponseEntity<ApiResponse<Offer>> rejectOffer(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Offer rejected", offerService.rejectOffer(id)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete offer (only DRAFT offers)")
    public ResponseEntity<ApiResponse<Void>> deleteOffer(@PathVariable Long id) {
        offerService.deleteOffer(id);
        return ResponseEntity.ok(ApiResponse.success("Offer deleted", null));
    }
}
