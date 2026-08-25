package com.civicconnect.service.impl;

import com.civicconnect.entity.Complaint;
import com.civicconnect.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * Sends notification emails when a complaint's status changes.
 * Failures are logged rather than propagated so that a misconfigured
 * mail server never breaks the core complaint workflow.
 */
@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailServiceImpl.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:no-reply@civicconnect.com}")
    private String fromAddress;

    @Value("${app.mail.enabled:false}")
    private boolean mailEnabled;

    public EmailServiceImpl(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Override
    public void sendStatusUpdateEmail(Complaint complaint) {
        if (!mailEnabled) {
            log.info("Email notifications disabled. Skipping status update email for complaint #{}", complaint.getId());
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromAddress);
            message.setTo(complaint.getReportedBy().getEmail());
            message.setSubject("CivicConnect: Your complaint status has been updated");
            message.setText(String.format(
                    "Hello %s,%n%nThe status of your complaint \"%s\" has been updated to: %s.%n%n" +
                            "You can log in to CivicConnect to view the full details.%n%nThank you for helping improve your community.%n%n- CivicConnect Team",
                    complaint.getReportedBy().getFullName(),
                    complaint.getTitle(),
                    complaint.getStatus().getDisplayName()
            ));
            mailSender.send(message);
        } catch (Exception ex) {
            log.error("Failed to send status update email for complaint #{}", complaint.getId(), ex);
        }
    }
}
