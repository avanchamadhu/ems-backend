package com.ems.repository;

import com.ems.entity.Leave;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface LeaveRepository extends JpaRepository<Leave, Long> {

    List<Leave> findByEmployeeId(Long employeeId);

    List<Leave> findByStatus(Leave.LeaveStatus status);

    @Query("SELECT l FROM Leave l WHERE " +
           "(:employeeId IS NULL OR l.employee.id = :employeeId) AND " +
           "(:status IS NULL OR l.status = :status)")
    List<Leave> findByFilters(@Param("employeeId") Long employeeId,
                               @Param("status") Leave.LeaveStatus status);

    long countByStatus(Leave.LeaveStatus status);
}
