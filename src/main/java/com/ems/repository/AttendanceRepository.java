package com.ems.repository;

import com.ems.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByEmployeeId(Long employeeId);

    Optional<Attendance> findByEmployeeIdAndAttendanceDate(Long employeeId, LocalDate date);

    // Use date range instead of MONTH()/YEAR() — those are MySQL SQL functions, not JPQL
    @Query("SELECT a FROM Attendance a WHERE a.employee.id = :employeeId " +
           "AND a.attendanceDate >= :startDate AND a.attendanceDate <= :endDate")
    List<Attendance> findByEmployeeAndMonth(@Param("employeeId") Long employeeId,
                                             @Param("startDate") LocalDate startDate,
                                             @Param("endDate") LocalDate endDate);

    @Query("SELECT a FROM Attendance a WHERE " +
           "a.attendanceDate >= :startDate AND a.attendanceDate <= :endDate")
    List<Attendance> findAllByMonth(@Param("startDate") LocalDate startDate,
                                    @Param("endDate") LocalDate endDate);

    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.employee.id = :employeeId " +
           "AND a.status = :status " +
           "AND a.attendanceDate >= :startDate AND a.attendanceDate <= :endDate")
    long countByEmployeeAndStatusAndMonth(@Param("employeeId") Long employeeId,
                                           @Param("status") Attendance.AttendanceStatus status,
                                           @Param("startDate") LocalDate startDate,
                                           @Param("endDate") LocalDate endDate);
}
