package com.ems.service;

import com.ems.entity.Employee;
import com.ems.entity.Leave;
import com.ems.exception.BadRequestException;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.EmployeeRepository;
import com.ems.repository.LeaveRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class LeaveService {

    @Autowired
    private LeaveRepository leaveRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private EmailService emailService;

    public List<Leave> getAllLeaves(Long employeeId, String status) {
        Leave.LeaveStatus leaveStatus = null;
        if (status != null && !status.isBlank()) {
            try { leaveStatus = Leave.LeaveStatus.valueOf(status.toUpperCase()); } catch (Exception ignored) {}
        }
        if (employeeId == null && leaveStatus == null) return leaveRepository.findAll();
        return leaveRepository.findByFilters(employeeId, leaveStatus);
    }

    public Leave getLeaveById(Long id) {
        return leaveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave", "id", id));
    }

    public Leave applyLeave(Leave leave) {
        Employee employee = employeeRepository.findById(leave.getEmployee().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", leave.getEmployee().getId()));

        if (leave.getFromDate().isAfter(leave.getToDate())) {
            throw new BadRequestException("From date cannot be after To date");
        }

        long days = ChronoUnit.DAYS.between(leave.getFromDate(), leave.getToDate()) + 1;
        leave.setTotalDays((int) days);
        leave.setEmployee(employee);
        leave.setStatus(Leave.LeaveStatus.PENDING);
        return leaveRepository.save(leave);
    }

    public Leave approveLeave(Long id, Long approvedById) {
        Leave leave = getLeaveById(id);
        if (leave.getStatus() != Leave.LeaveStatus.PENDING) {
            throw new BadRequestException("Only pending leaves can be approved");
        }
        Employee approver = employeeRepository.findById(approvedById)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", approvedById));

        leave.setStatus(Leave.LeaveStatus.APPROVED);
        leave.setApprovedBy(approver);
        leave.setApprovedDate(LocalDate.now());
        Leave saved = leaveRepository.save(leave);

        emailService.sendLeaveStatusEmail(
                leave.getEmployee().getEmail(),
                leave.getEmployee().getFirstName(),
                leave.getLeaveType().name(),
                "APPROVED",
                leave.getFromDate() + " to " + leave.getToDate());
        return saved;
    }

    public Leave rejectLeave(Long id) {
        Leave leave = getLeaveById(id);
        if (leave.getStatus() != Leave.LeaveStatus.PENDING) {
            throw new BadRequestException("Only pending leaves can be rejected");
        }
        leave.setStatus(Leave.LeaveStatus.REJECTED);
        Leave saved = leaveRepository.save(leave);

        emailService.sendLeaveStatusEmail(
                leave.getEmployee().getEmail(),
                leave.getEmployee().getFirstName(),
                leave.getLeaveType().name(),
                "REJECTED",
                leave.getFromDate() + " to " + leave.getToDate());
        return saved;
    }

    public Leave cancelLeave(Long id) {
        Leave leave = getLeaveById(id);
        if (leave.getStatus() == Leave.LeaveStatus.APPROVED || leave.getStatus() == Leave.LeaveStatus.REJECTED) {
            throw new BadRequestException("Cannot cancel an already " + leave.getStatus().name().toLowerCase() + " leave");
        }
        leave.setStatus(Leave.LeaveStatus.CANCELLED);
        return leaveRepository.save(leave);
    }

    public void deleteLeave(Long id) {
        if (!leaveRepository.existsById(id)) {
            throw new ResourceNotFoundException("Leave", "id", id);
        }
        leaveRepository.deleteById(id);
    }
}
