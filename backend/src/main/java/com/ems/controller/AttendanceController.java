package com.ems.controller;

import com.ems.dto.ApiResponse;
import com.ems.entity.Attendance;
import com.ems.service.AttendanceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@Tag(name = "Attendance", description = "Attendance management APIs")
public class AttendanceController {

    @Autowired
    private AttendanceService attendanceService;

    @GetMapping
    @Operation(summary = "Get attendance records with optional filters")
    public ResponseEntity<ApiResponse<List<Attendance>>> getAllAttendance(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year) {
        return ResponseEntity.ok(ApiResponse.success(
                attendanceService.getAllAttendance(employeeId, month, year)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get attendance record by ID")
    public ResponseEntity<ApiResponse<Attendance>> getAttendanceById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getAttendanceById(id)));
    }

    @PostMapping
    @Operation(summary = "Mark attendance")
    public ResponseEntity<ApiResponse<Attendance>> markAttendance(@RequestBody Attendance attendance) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Attendance marked successfully",
                        attendanceService.markAttendance(attendance)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update attendance record")
    public ResponseEntity<ApiResponse<Attendance>> updateAttendance(
            @PathVariable Long id, @RequestBody Attendance attendance) {
        return ResponseEntity.ok(ApiResponse.success("Attendance updated",
                attendanceService.updateAttendance(id, attendance)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete attendance record")
    public ResponseEntity<ApiResponse<Void>> deleteAttendance(@PathVariable Long id) {
        attendanceService.deleteAttendance(id);
        return ResponseEntity.ok(ApiResponse.success("Attendance record deleted", null));
    }
}
