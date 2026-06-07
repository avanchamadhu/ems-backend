package com.ems.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    // required=false so app starts even when SMTP is not configured
    @Autowired(required = false)
    private JavaMailSender mailSender;

    public void sendEmail(String to, String subject, String body) {
        if (mailSender == null) {
            System.out.println("[EMAIL SKIPPED - SMTP not configured] To: " + to + " | Subject: " + subject);
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Email sending failed: " + e.getMessage());
        }
    }

    public void sendInterviewScheduledEmail(String to, String candidateName,
                                             String jobTitle, String interviewDate,
                                             String interviewType) {
        String subject = "Interview Scheduled - " + jobTitle;
        String body = String.format(
                "Dear %s,\n\nYour interview has been scheduled.\n\nPosition: %s\nType: %s\nDate: %s\n\nBest regards,\nHR Team",
                candidateName, jobTitle, interviewType, interviewDate);
        sendEmail(to, subject, body);
    }

    public void sendOfferEmail(String to, String candidateName, String jobTitle) {
        String subject = "Offer Letter - " + jobTitle;
        String body = String.format(
                "Dear %s,\n\nCongratulations! We are delighted to extend an offer for %s.\n\nBest regards,\nHR Team",
                candidateName, jobTitle);
        sendEmail(to, subject, body);
    }

    public void sendPasswordResetEmail(String to, String username, String tempPassword) {
        String subject = "EMS - Password Reset";
        String body = String.format(
                "Dear %s,\n\nYour temporary password: %s\n\nPlease login and change it immediately.\n\nEMS Team",
                username, tempPassword);
        sendEmail(to, subject, body);
    }

    public void sendLeaveStatusEmail(String to, String employeeName,
                                      String leaveType, String status, String dates) {
        String subject = "Leave Request " + status;
        String body = String.format(
                "Dear %s,\n\nYour %s leave request for %s has been %s.\n\nBest regards,\nHR Team",
                employeeName, leaveType, dates, status.toLowerCase());
        sendEmail(to, subject, body);
    }
}
