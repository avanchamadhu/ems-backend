package com.ems.service;

import com.ems.entity.Attendance;
import com.ems.entity.Employee;
import com.ems.exception.BadRequestException;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.AttendanceRepository;
import com.ems.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
public class AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    public List<Attendance> getAllAttendance(Long employeeId, Integer month, Integer year) {
        int m = (month != null) ? month : LocalDate.now().getMonthValue();
        int y = (year != null) ? year : LocalDate.now().getYear();

        LocalDate startDate = LocalDate.of(y, m, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        if (employeeId != null) {
            return attendanceRepository.findByEmployeeAndMonth(employeeId, startDate, endDate);
        }
        return attendanceRepository.findAllByMonth(startDate, endDate);
    }

    public Attendance getAttendanceById(Long id) {
        return attendanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance", "id", id));
    }

    public Attendance markAttendance(Attendance attendance) {
        Employee employee = employeeRepository.findById(attendance.getEmployee().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id",
                        attendance.getEmployee().getId()));

        LocalDate date = attendance.getAttendanceDate() != null
                ? attendance.getAttendanceDate()
                : LocalDate.now();

        attendanceRepository.findByEmployeeIdAndAttendanceDate(employee.getId(), date)
                .ifPresent(a -> {
                    throw new BadRequestException("Attendance already marked for this date");
                });

        attendance.setEmployee(employee);
        attendance.setAttendanceDate(date);
        return attendanceRepository.save(attendance);
    }

    public Attendance updateAttendance(Long id, Attendance updatedData) {
        Attendance existing = getAttendanceById(id);
        existing.setCheckIn(updatedData.getCheckIn());
        existing.setCheckOut(updatedData.getCheckOut());
        existing.setStatus(updatedData.getStatus());
        existing.setRemarks(updatedData.getRemarks());
        return attendanceRepository.save(existing);
    }

    public void deleteAttendance(Long id) {
        if (!attendanceRepository.existsById(id)) {
            throw new ResourceNotFoundException("Attendance", "id", id);
        }
        attendanceRepository.deleteById(id);
    }
}
