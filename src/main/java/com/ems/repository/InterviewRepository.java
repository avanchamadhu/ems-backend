package com.ems.repository;

import com.ems.entity.Interview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface InterviewRepository extends JpaRepository<Interview, Long> {

    List<Interview> findByCandidateId(Long candidateId);

    List<Interview> findByJobId(Long jobId);

    List<Interview> findByStatus(Interview.InterviewStatus status);

    List<Interview> findByInterviewerId(Long interviewerId);

    @Query("SELECT i FROM Interview i WHERE " +
           "(:search IS NULL OR LOWER(i.candidate.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(i.candidate.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(i.job.title) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:status IS NULL OR i.status = :status)")
    List<Interview> findByFilters(@Param("search") String search,
                                   @Param("status") Interview.InterviewStatus status);

    long countByStatus(Interview.InterviewStatus status);
}
