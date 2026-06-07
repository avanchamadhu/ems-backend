package com.ems.config;

import com.ems.entity.*;
import com.ems.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired private UserRepository userRepository;
    @Autowired private EmployeeRepository employeeRepository;
    @Autowired private JobRepository jobRepository;
    @Autowired private CandidateRepository candidateRepository;
    @Autowired private InterviewRepository interviewRepository;
    @Autowired private OnboardingRepository onboardingRepository;
    @Autowired private AttendanceRepository attendanceRepository;
    @Autowired private LeaveRepository leaveRepository;
    @Autowired private OfferRepository offerRepository;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) return;

        System.out.println("=== Initializing sample data for all roles ===");

        // ── USERS (one per role) ──────────────────────────────────────────────
        User adminUser    = save("admin",        "admin123",      "admin@ems.com",       User.Role.ADMIN);
        User recruiterUser= save("recruiter",    "recruiter123",  "recruiter@ems.com",   User.Role.RECRUITER);
        User hrUser       = save("hr.manager",   "hr123",         "hr@ems.com",          User.Role.HR);
        User intUser      = save("john.doe",     "int123",        "john.doe@ems.com",    User.Role.INTERVIEWER);
        User offerUser    = save("offer.mgr",    "offer123",      "offers@ems.com",      User.Role.OFFER_MANAGER);

        // ── EMPLOYEES ─────────────────────────────────────────────────────────
        Employee emp1 = emp("EMP0001","John","Doe","john.doe@ems.com","9876543210",
                "Engineering","Senior Developer",new BigDecimal("85000"),
                LocalDate.of(2022,3,15),"123 Main Street, Bangalore",intUser);
        Employee emp2 = emp("EMP0002","Jane","Smith","jane.smith@ems.com","9876543211",
                "HR","HR Manager",new BigDecimal("75000"),
                LocalDate.of(2021,7,1),"456 Park Avenue, Mumbai",hrUser);
        Employee emp3 = emp("EMP0003","Robert","Johnson","robert.j@ems.com","9876543212",
                "Finance","Finance Analyst",new BigDecimal("65000"),
                LocalDate.of(2023,1,10),"789 Lake Road, Pune",null);
        Employee emp4 = emp("EMP0004","Priya","Sharma","priya.s@ems.com","9876543213",
                "Engineering","UI/UX Designer",new BigDecimal("70000"),
                LocalDate.of(2022,9,5),"321 Rose Garden, Hyderabad",null);
        Employee emp5 = emp("EMP0005","Mike","Wilson","mike.w@ems.com","9876543214",
                "Engineering","Tech Lead",new BigDecimal("95000"),
                LocalDate.of(2020,6,1),"555 Tech Park, Bengaluru",null);

        // ── JOBS ──────────────────────────────────────────────────────────────
        Job job1 = job("Senior Java Developer",
                "Experienced Java developer with Spring Boot expertise.",
                "Engineering","Bangalore",Job.JobType.FULL_TIME,3,"8-12 LPA",
                "Java, Spring Boot, MySQL, React",2,Job.JobStatus.OPEN,30);
        Job job2 = job("HR Executive",
                "Dynamic HR professional for talent acquisition and employee relations.",
                "HR","Mumbai",Job.JobType.FULL_TIME,2,"4-6 LPA",
                "Recruitment, HR Policies, Communication",1,Job.JobStatus.OPEN,25);
        Job job3 = job("React Frontend Developer",
                "Frontend developer with strong React.js and JavaScript skills.",
                "Engineering","Pune",Job.JobType.FULL_TIME,2,"6-10 LPA",
                "React.js, JavaScript, Bootstrap, REST APIs",3,Job.JobStatus.OPEN,20);
        Job job4 = job("QA Engineer",
                "Manual and automation testing experience required.",
                "QA","Hyderabad",Job.JobType.FULL_TIME,3,"5-8 LPA",
                "Selenium, TestNG, JIRA, API Testing",1,Job.JobStatus.CLOSED,0);

        // ── CANDIDATES ────────────────────────────────────────────────────────
        // Stage 1 — RECRUITER added these
        Candidate c1 = candidate(job1,"Amit","Kumar","amit.k@gmail.com","9988776655",
                4,"TechCorp",700000,1000000,30,"Java, Spring Boot, MySQL",
                Candidate.CandidateStatus.SHORTLISTED, LocalDate.now().minusDays(8));

        Candidate c2 = candidate(job1,"Sneha","Patel","sneha.p@gmail.com","9988776644",
                3,"InfoSys",600000,900000,45,"Java, Microservices, Docker",
                Candidate.CandidateStatus.INTERVIEW_SCHEDULED, LocalDate.now().minusDays(6));

        Candidate c3 = candidate(job3,"Rahul","Gupta","rahul.g@gmail.com","9988776633",
                2,"StartupXYZ",500000,800000,15,"React.js, JavaScript, HTML, CSS",
                Candidate.CandidateStatus.INTERVIEW_SCHEDULED, LocalDate.now().minusDays(4));

        Candidate c4 = candidate(job2,"Kavya","Reddy","kavya.r@gmail.com","9988776622",
                2,"HR Solutions",400000,600000,30,"Recruitment, HR Ops, Excel",
                Candidate.CandidateStatus.APPLIED, LocalDate.now().minusDays(2));

        // Stage 2 — interview done, selected for offer
        Candidate c5 = candidate(job1,"Arun","Mehta","arun.m@gmail.com","9988776611",
                5,"Wipro",900000,1300000,60,"Java, Spring, Hibernate, AWS",
                Candidate.CandidateStatus.SELECTED, LocalDate.now().minusDays(12));

        // Stage 3 — offer sent, candidate accepted → onboarding
        Candidate c6 = candidate(job3,"Divya","Nair","divya.n@gmail.com","9988776600",
                3,"Cognizant",650000,950000,30,"React, Vue, TypeScript",
                Candidate.CandidateStatus.JOINED, LocalDate.now().minusDays(20));

        // ── INTERVIEWS ────────────────────────────────────────────────────────
        // Pending feedback — INTERVIEWER (John Doe) needs to act on these
        interview(c2, job1, emp1, LocalDateTime.now().plusDays(2),
                Interview.InterviewType.TECHNICAL, 1,
                Interview.InterviewStatus.SCHEDULED, Interview.InterviewResult.PENDING,
                null, null);

        interview(c3, job3, emp1, LocalDateTime.now().plusDays(3),
                Interview.InterviewType.VIDEO, 1,
                Interview.InterviewStatus.SCHEDULED, Interview.InterviewResult.PENDING,
                null, null);

        // Completed interview (Arun passed — led to selection)
        interview(c5, job1, emp5, LocalDateTime.now().minusDays(7),
                Interview.InterviewType.IN_PERSON, 2,
                Interview.InterviewStatus.COMPLETED, Interview.InterviewResult.PASS,
                "Strong problem-solving skills. Excellent system design knowledge.", 9);

        // ── OFFERS ────────────────────────────────────────────────────────────
        // OFFER_MANAGER created a DRAFT offer for Arun (SELECTED candidate)
        Offer offer1 = new Offer();
        offer1.setCandidate(c5);
        offer1.setJob(job1);
        offer1.setOfferedSalary(new BigDecimal("1200000"));
        offer1.setOfferDate(LocalDate.now().minusDays(2));
        offer1.setJoiningDate(LocalDate.now().plusDays(30));
        offer1.setExpiryDate(LocalDate.now().plusDays(14));
        offer1.setStatus(Offer.OfferStatus.DRAFT);
        offer1.setRemarks("Offer pending final approval before sending.");
        offerRepository.save(offer1);

        // Accepted offer for Divya (already JOINED)
        Offer offer2 = new Offer();
        offer2.setCandidate(c6);
        offer2.setJob(job3);
        offer2.setOfferedSalary(new BigDecimal("950000"));
        offer2.setOfferDate(LocalDate.now().minusDays(15));
        offer2.setJoiningDate(LocalDate.now().plusDays(5));
        offer2.setExpiryDate(LocalDate.now().minusDays(5));
        offer2.setStatus(Offer.OfferStatus.ACCEPTED);
        offer2.setRemarks("Candidate accepted and confirmed joining date.");
        offerRepository.save(offer2);

        // ── ONBOARDING ────────────────────────────────────────────────────────
        Onboarding ob1 = new Onboarding();
        ob1.setCandidate(c6);
        ob1.setEmployee(emp2); // Jane Smith (HR) is the buddy
        ob1.setJoiningDate(LocalDate.now().plusDays(5));
        ob1.setDocumentsSubmitted(true);
        ob1.setLaptopAssigned(false);
        ob1.setEmailCreated(true);
        ob1.setIdCardIssued(false);
        ob1.setOrientationCompleted(false);
        ob1.setTrainingCompleted(false);
        ob1.setStatus(Onboarding.OnboardingStatus.IN_PROGRESS);
        ob1.setRemarks("Documents received. Laptop and ID card pending.");
        onboardingRepository.save(ob1);

        // ── ATTENDANCE (this month) ────────────────────────────────────────────
        LocalDate today = LocalDate.now();
        attend(emp1, today, "09:00", "18:00", Attendance.AttendanceStatus.PRESENT, null);
        attend(emp2, today, "08:30", "17:30", Attendance.AttendanceStatus.PRESENT, null);
        attend(emp3, today, "09:15", "18:15", Attendance.AttendanceStatus.PRESENT, null);
        attend(emp4, today, null,    null,    Attendance.AttendanceStatus.ABSENT,  "Sick leave");
        attend(emp5, today, "08:00", "17:00", Attendance.AttendanceStatus.PRESENT, null);

        // Yesterday
        LocalDate yesterday = today.minusDays(1);
        attend(emp1, yesterday, "09:00", "18:00", Attendance.AttendanceStatus.PRESENT, null);
        attend(emp2, yesterday, "08:30", "17:30", Attendance.AttendanceStatus.PRESENT, null);
        attend(emp3, yesterday, "10:00", "18:00", Attendance.AttendanceStatus.LATE, "Traffic delay");
        attend(emp4, yesterday, "09:00", "13:00", Attendance.AttendanceStatus.HALF_DAY, null);
        attend(emp5, yesterday, "08:00", "17:00", Attendance.AttendanceStatus.PRESENT, null);

        // ── LEAVES ────────────────────────────────────────────────────────────
        Leave leave1 = new Leave();
        leave1.setEmployee(emp1);
        leave1.setLeaveType(Leave.LeaveType.CASUAL);
        leave1.setFromDate(today.plusDays(7));
        leave1.setToDate(today.plusDays(9));
        leave1.setTotalDays(3);
        leave1.setReason("Family function — need to travel.");
        leave1.setStatus(Leave.LeaveStatus.PENDING);
        leaveRepository.save(leave1);

        Leave leave2 = new Leave();
        leave2.setEmployee(emp4);
        leave2.setLeaveType(Leave.LeaveType.SICK);
        leave2.setFromDate(today.minusDays(3));
        leave2.setToDate(today.minusDays(2));
        leave2.setTotalDays(2);
        leave2.setReason("Fever and cold.");
        leave2.setStatus(Leave.LeaveStatus.APPROVED);
        leave2.setApprovedBy(emp2);
        leave2.setApprovedDate(today.minusDays(4));
        leaveRepository.save(leave2);

        Leave leave3 = new Leave();
        leave3.setEmployee(emp3);
        leave3.setLeaveType(Leave.LeaveType.EARNED);
        leave3.setFromDate(today.plusDays(14));
        leave3.setToDate(today.plusDays(18));
        leave3.setTotalDays(5);
        leave3.setReason("Annual vacation.");
        leave3.setStatus(Leave.LeaveStatus.PENDING);
        leaveRepository.save(leave3);

        System.out.println("=== Sample data loaded successfully ===");
        System.out.println("Login credentials:");
        System.out.println("  ADMIN         → admin      / admin123");
        System.out.println("  RECRUITER     → recruiter  / recruiter123");
        System.out.println("  HR            → hr.manager / hr123");
        System.out.println("  INTERVIEWER   → john.doe   / int123");
        System.out.println("  OFFER_MANAGER → offer.mgr  / offer123");
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private User save(String username, String password, String email, User.Role role) {
        User u = new User();
        u.setUsername(username); u.setPassword(password);
        u.setEmail(email); u.setRole(role); u.setIsActive(true);
        return userRepository.save(u);
    }

    private Employee emp(String code, String first, String last, String email,
                         String phone, String dept, String desig, BigDecimal salary,
                         LocalDate joinDate, String address, User user) {
        Employee e = new Employee();
        e.setEmpCode(code); e.setFirstName(first); e.setLastName(last);
        e.setEmail(email); e.setPhone(phone); e.setDepartment(dept);
        e.setDesignation(desig); e.setSalary(salary);
        e.setJoinDate(joinDate); e.setAddress(address);
        e.setStatus(Employee.Status.ACTIVE);
        if (user != null) e.setUser(user);
        return employeeRepository.save(e);
    }

    private Job job(String title, String desc, String dept, String loc,
                    Job.JobType type, int exp, String salaryRange,
                    String skills, int openings, Job.JobStatus status, int closingDays) {
        Job j = new Job();
        j.setTitle(title); j.setDescription(desc); j.setDepartment(dept);
        j.setLocation(loc); j.setJobType(type); j.setExperienceRequired(exp);
        j.setSalaryRange(salaryRange); j.setSkillsRequired(skills);
        j.setOpenings(openings); j.setStatus(status);
        j.setPostedDate(LocalDate.now().minusDays(10));
        if (closingDays > 0) j.setClosingDate(LocalDate.now().plusDays(closingDays));
        return jobRepository.save(j);
    }

    private Candidate candidate(Job job, String first, String last, String email,
                                String phone, int exp, String company,
                                long currentCtc, long expectedCtc, int notice,
                                String skills, Candidate.CandidateStatus status,
                                LocalDate appliedDate) {
        Candidate c = new Candidate();
        c.setJob(job); c.setFirstName(first); c.setLastName(last);
        c.setEmail(email); c.setPhone(phone); c.setExperience(exp);
        c.setCurrentCompany(company);
        c.setCurrentCtc(BigDecimal.valueOf(currentCtc));
        c.setExpectedCtc(BigDecimal.valueOf(expectedCtc));
        c.setNoticePeriod(notice); c.setSkills(skills);
        c.setStatus(status); c.setAppliedDate(appliedDate);
        return candidateRepository.save(c);
    }

    private void interview(Candidate candidate, Job job, Employee interviewer,
                           LocalDateTime date, Interview.InterviewType type,
                           int round, Interview.InterviewStatus status,
                           Interview.InterviewResult result,
                           String feedback, Integer rating) {
        Interview i = new Interview();
        i.setCandidate(candidate); i.setJob(job); i.setInterviewer(interviewer);
        i.setInterviewDate(date); i.setInterviewType(type); i.setRound(round);
        i.setStatus(status); i.setResult(result);
        if (feedback != null) i.setFeedback(feedback);
        if (rating != null) i.setRating(rating);
        interviewRepository.save(i);
    }

    private void attend(Employee emp, LocalDate date, String checkIn, String checkOut,
                        Attendance.AttendanceStatus status, String remarks) {
        Attendance a = new Attendance();
        a.setEmployee(emp); a.setAttendanceDate(date);
        if (checkIn  != null) a.setCheckIn(LocalTime.parse(checkIn));
        if (checkOut != null) a.setCheckOut(LocalTime.parse(checkOut));
        a.setStatus(status);
        if (remarks != null) a.setRemarks(remarks);
        attendanceRepository.save(a);
    }
}
