
package com.civicconnect.service;

import com.civicconnect.entity.Complaint;

public interface EmailService {

    void sendStatusUpdateEmail(Complaint complaint);

    void sendPriorityEscalationEmail(Complaint complaint);
}
