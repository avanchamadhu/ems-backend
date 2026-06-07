package com.ems.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "onboarding")
public class Onboarding {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "candidate_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Candidate candidate;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "employee_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "user"})
    private Employee employee;

    @Column(name = "joining_date")
    private LocalDate joiningDate;

    @Column(name = "documents_submitted")
    private Boolean documentsSubmitted = false;

    @Column(name = "laptop_assigned")
    private Boolean laptopAssigned = false;

    @Column(name = "email_created")
    private Boolean emailCreated = false;

    @Column(name = "id_card_issued")
    private Boolean idCardIssued = false;

    @Column(name = "orientation_completed")
    private Boolean orientationCompleted = false;

    @Column(name = "training_completed")
    private Boolean trainingCompleted = false;

    @Enumerated(EnumType.STRING)
    private OnboardingStatus status = OnboardingStatus.PENDING;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public Onboarding() {}

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Candidate getCandidate() { return candidate; }
    public void setCandidate(Candidate candidate) { this.candidate = candidate; }

    public Employee getEmployee() { return employee; }
    public void setEmployee(Employee employee) { this.employee = employee; }

    public LocalDate getJoiningDate() { return joiningDate; }
    public void setJoiningDate(LocalDate joiningDate) { this.joiningDate = joiningDate; }

    public Boolean getDocumentsSubmitted() { return documentsSubmitted; }
    public void setDocumentsSubmitted(Boolean documentsSubmitted) { this.documentsSubmitted = documentsSubmitted; }

    public Boolean getLaptopAssigned() { return laptopAssigned; }
    public void setLaptopAssigned(Boolean laptopAssigned) { this.laptopAssigned = laptopAssigned; }

    public Boolean getEmailCreated() { return emailCreated; }
    public void setEmailCreated(Boolean emailCreated) { this.emailCreated = emailCreated; }

    public Boolean getIdCardIssued() { return idCardIssued; }
    public void setIdCardIssued(Boolean idCardIssued) { this.idCardIssued = idCardIssued; }

    public Boolean getOrientationCompleted() { return orientationCompleted; }
    public void setOrientationCompleted(Boolean orientationCompleted) { this.orientationCompleted = orientationCompleted; }

    public Boolean getTrainingCompleted() { return trainingCompleted; }
    public void setTrainingCompleted(Boolean trainingCompleted) { this.trainingCompleted = trainingCompleted; }

    public OnboardingStatus getStatus() { return status; }
    public void setStatus(OnboardingStatus status) { this.status = status; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public enum OnboardingStatus {
        PENDING, IN_PROGRESS, COMPLETED
    }
}
