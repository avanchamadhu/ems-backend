package com.ems.controller;

import com.ems.dto.ApiResponse;
import com.ems.entity.Leave;
import com.ems.service.LeaveService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leaves")
@Tag(name = "Leaves", description = "Leave management APIs")
public class LeaveController {

    @Autowired
    private LeaveService leaveService;

    @GetMapping
    @Operation(summary = "Get all leave requests with optional filters")
    public ResponseEntity<ApiResponse<List<Leave>>> getAllLeaves(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(ApiResponse.success(leaveService.getAllLeaves(employeeId, status)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get leave by ID")
    public ResponseEntity<ApiResponse<Leave>> getLeaveById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(leaveService.getLeaveById(id)));
    }

    @PostMapping
    @Operation(summary = "Apply for leave")
    public ResponseEntity<ApiResponse<Leave>> applyLeave(@RequestBody Leave leave) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Leave application submitted",
                        leaveService.applyLeave(leave)));
    }

    @PatchMapping("/{id}/approve")
    @Operation(summary = "Approve leave request")
    public ResponseEntity<ApiResponse<Leave>> approveLeave(
            @PathVariable Long id, @RequestBody Map<String, Long> body) {
        return ResponseEntity.ok(ApiResponse.success("Leave approved",
                leaveService.approveLeave(id, body.get("approvedById"))));
    }

    @PatchMapping("/{id}/reject")
    @Operation(summary = "Reject leave request")
    public ResponseEntity<ApiResponse<Leave>> rejectLeave(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Leave rejected", leaveService.rejectLeave(id)));
    }

    @PatchMapping("/{id}/cancel")
    @Operation(summary = "Cancel leave request")
    public ResponseEntity<ApiResponse<Leave>> cancelLeave(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Leave cancelled", leaveService.cancelLeave(id)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete leave record")
    public ResponseEntity<ApiResponse<Void>> deleteLeave(@PathVariable Long id) {
        leaveService.deleteLeave(id);
        return ResponseEntity.ok(ApiResponse.success("Leave record deleted", null));
    }
}
