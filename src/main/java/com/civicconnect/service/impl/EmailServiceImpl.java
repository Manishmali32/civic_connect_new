
package com.civicconnect.service.impl;

import com.civicconnect.entity.Complaint;
import com.civicconnect.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger log =
            LoggerFactory.getLogger(EmailServiceImpl.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:no-reply@civicconnect.com}")
    private String fromAddress;

    @Value("${app.mail.enabled:false}")
    private boolean mailEnabled;

    @Value("${app.admin.email:admin@civicconnect.com}")
    private String adminEmail;

    public EmailServiceImpl(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Override
    public void sendStatusUpdateEmail(Complaint complaint) {

        if (!mailEnabled) {
            log.info("Email notifications disabled for complaint #{}",
                    complaint.getId());
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromAddress);
            message.setTo(complaint.getReportedBy().getEmail());
            message.setSubject(
                    "CivicConnect: Your complaint status has been updated");
            message.setText(
                    "Hello " + complaint.getReportedBy().getFullName()
                            + ",\n\nYour complaint \"" + complaint.getTitle()
                            + "\" has been updated to: "
                            + complaint.getStatus().getDisplayName()
                            + ".\n\nThank you,\nCivicConnect Team"
            );

            mailSender.send(message);

        } catch (Exception ex) {
            log.error("Failed to send status email for complaint #{}",
                    complaint.getId(), ex);
        }
    }

    @Override
    public void sendPriorityEscalationEmail(Complaint complaint) {

        if (!"CRITICAL".equalsIgnoreCase(complaint.getPriority())) {
            return;
        }

        log.warn("CRITICAL complaint escalation triggered. Complaint ID: {}",
                complaint.getId());

        if (!mailEnabled) {
            log.warn("Admin email disabled. Critical complaint #{} needs attention.",
                    complaint.getId());
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromAddress);
            message.setTo(adminEmail);
            message.setSubject(
                    "URGENT: Critical CivicConnect Complaint #" + complaint.getId());

            message.setText(
                    "A critical complaint requires immediate attention.\n\n"
                            + "Complaint ID: " + complaint.getId()
                            + "\nTitle: " + complaint.getTitle()
                            + "\nDescription: " + complaint.getDescription()
                            + "\nPriority: " + complaint.getPriority()
                            + "\nCategory: " + complaint.getCategory()
                            + "\nDepartment: "
                            + (complaint.getDepartment() != null
                            ? complaint.getDepartment().getName()
                            : "Not assigned")
                            + "\n\nPlease review this complaint immediately."
            );

            mailSender.send(message);

            log.info("Critical complaint email sent to admin for complaint #{}",
                    complaint.getId());

        } catch (Exception ex) {
            log.error("Failed to send critical escalation email for complaint #{}",
                    complaint.getId(), ex);
        }
    }
}
