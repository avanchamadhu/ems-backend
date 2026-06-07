package com.ems.dto;

public class DashboardStatsDTO {

    private long totalEmployees;
    private long activeEmployees;
    private long totalJobs;
    private long openJobs;
    private long totalCandidates;
    private long shortlistedCandidates;
    private long scheduledInterviews;
    private long pendingOnboarding;
    private long pendingLeaves;
    private long todayPresent;
    private long pendingOffers;
    private long totalOffers;

    public DashboardStatsDTO() {}

    public long getTotalEmployees() { return totalEmployees; }
    public void setTotalEmployees(long v) { this.totalEmployees = v; }

    public long getActiveEmployees() { return activeEmployees; }
    public void setActiveEmployees(long v) { this.activeEmployees = v; }

    public long getTotalJobs() { return totalJobs; }
    public void setTotalJobs(long v) { this.totalJobs = v; }

    public long getOpenJobs() { return openJobs; }
    public void setOpenJobs(long v) { this.openJobs = v; }

    public long getTotalCandidates() { return totalCandidates; }
    public void setTotalCandidates(long v) { this.totalCandidates = v; }

    public long getShortlistedCandidates() { return shortlistedCandidates; }
    public void setShortlistedCandidates(long v) { this.shortlistedCandidates = v; }

    public long getScheduledInterviews() { return scheduledInterviews; }
    public void setScheduledInterviews(long v) { this.scheduledInterviews = v; }

    public long getPendingOnboarding() { return pendingOnboarding; }
    public void setPendingOnboarding(long v) { this.pendingOnboarding = v; }

    public long getPendingLeaves() { return pendingLeaves; }
    public void setPendingLeaves(long v) { this.pendingLeaves = v; }

    public long getTodayPresent() { return todayPresent; }
    public void setTodayPresent(long v) { this.todayPresent = v; }

    public long getPendingOffers() { return pendingOffers; }
    public void setPendingOffers(long v) { this.pendingOffers = v; }

    public long getTotalOffers() { return totalOffers; }
    public void setTotalOffers(long v) { this.totalOffers = v; }
}
