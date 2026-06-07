package com.ems.service;

import com.ems.dto.DashboardStatsDTO;
import com.ems.entity.*;
import com.ems.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;

@Service
public class DashboardService {

    @Autowired private EmployeeRepository employeeRepository;
    @Autowired private JobRepository jobRepository;
    @Autowired private CandidateRepository candidateRepository;
    @Autowired private InterviewRepository interviewRepository;
    @Autowired private OnboardingRepository onboardingRepository;
    @Autowired private LeaveRepository leaveRepository;
    @Autowired private AttendanceRepository attendanceRepository;
    @Autowired private OfferRepository offerRepository;

    public DashboardStatsDTO getStats() {
        DashboardStatsDTO stats = new DashboardStatsDTO();

        stats.setTotalEmployees(employeeRepository.count());
        stats.setActiveEmployees(employeeRepository.countByStatus(Employee.Status.ACTIVE));
        stats.setTotalJobs(jobRepository.count());
        stats.setOpenJobs(jobRepository.countByStatus(Job.JobStatus.OPEN));
        stats.setTotalCandidates(candidateRepository.count());
        stats.setShortlistedCandidates(candidateRepository.countByStatus(
                Candidate.CandidateStatus.SHORTLISTED));
        stats.setScheduledInterviews(interviewRepository.countByStatus(
                Interview.InterviewStatus.SCHEDULED));
        stats.setPendingOnboarding(
                onboardingRepository.findByStatus(Onboarding.OnboardingStatus.PENDING).size());
        stats.setPendingLeaves(leaveRepository.countByStatus(Leave.LeaveStatus.PENDING));
        stats.setPendingOffers(offerRepository.countByStatus(Offer.OfferStatus.SENT));
        stats.setTotalOffers(offerRepository.count());

        LocalDate today = LocalDate.now();
        LocalDate startOfMonth = today.withDayOfMonth(1);
        LocalDate endOfMonth = today.withDayOfMonth(today.lengthOfMonth());
        stats.setTodayPresent(
            attendanceRepository.findAllByMonth(startOfMonth, endOfMonth)
                .stream()
                .filter(a -> a.getAttendanceDate().equals(today)
                          && a.getStatus() == Attendance.AttendanceStatus.PRESENT)
                .count()
        );
        return stats;
    }
}
