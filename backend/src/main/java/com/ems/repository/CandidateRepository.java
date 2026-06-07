package com.ems.repository;

import com.ems.entity.Candidate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CandidateRepository extends JpaRepository<Candidate, Long> {

    List<Candidate> findByJobId(Long jobId);

    List<Candidate> findByStatus(Candidate.CandidateStatus status);

    @Query("SELECT c FROM Candidate c WHERE " +
           "(:search IS NULL OR LOWER(c.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.email) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:jobId IS NULL OR c.job.id = :jobId) AND " +
           "(:status IS NULL OR c.status = :status)")
    List<Candidate> findByFilters(@Param("search") String search,
                                   @Param("jobId") Long jobId,
                                   @Param("status") Candidate.CandidateStatus status);

    long countByStatus(Candidate.CandidateStatus status);
}
