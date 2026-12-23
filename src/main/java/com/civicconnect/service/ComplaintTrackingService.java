package com.civicconnect.service;

import com.civicconnect.dto.api.ApiDtos.NotificationDto;
import com.civicconnect.dto.api.ApiDtos.StatusHistoryDto;
import com.civicconnect.entity.Complaint;
import com.civicconnect.entity.ComplaintStatus;
import com.civicconnect.entity.ComplaintStatusHistory;
import com.civicconnect.entity.Notification;
import com.civicconnect.exception.ResourceNotFoundException;
import com.civicconnect.repository.ComplaintStatusHistoryRepository;
import com.civicconnect.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Keeps the dated status timeline and the citizen's in-app notifications.
 * Called by ComplaintServiceImpl whenever a complaint is created, changes
 * status, is assigned to a department or is deleted.
 */
@Service
public class ComplaintTrackingService {

    private final ComplaintStatusHistoryRepository historyRepository;
    private final NotificationRepository notificationRepository;

    public ComplaintTrackingService(ComplaintStatusHistoryRepository historyRepository,
                                    NotificationRepository notificationRepository) {
        this.historyRepository = historyRepository;
        this.notificationRepository = notificationRepository;
    }

    // ---------------------------------------------------------------- writes

    @Transactional
    public void recordSubmitted(Complaint complaint) {
        historyRepository.save(new ComplaintStatusHistory(
                complaint.getId(), ComplaintStatus.SUBMITTED, LocalDateTime.now()));
        notify(complaint, "Your complaint \"" + shorten(complaint.getTitle()) + "\" (#" + complaint.getId()
                + ") was submitted successfully.");
    }

    @Transactional
    public void recordStatusChange(Complaint complaint) {
        historyRepository.save(new ComplaintStatusHistory(
                complaint.getId(), complaint.getStatus(), LocalDateTime.now()));
        notify(complaint, "Your complaint \"" + shorten(complaint.getTitle()) + "\" (#" + complaint.getId()
                + ") is now " + complaint.getStatus().getDisplayName() + ".");
    }

    @Transactional
    public void recordDepartmentAssigned(Complaint complaint) {
        notify(complaint, "Your complaint \"" + shorten(complaint.getTitle()) + "\" (#" + complaint.getId()
                + ") was assigned to " + complaint.getDepartment().getName() + ".");
    }

    @Transactional
    public void deleteFor(Long complaintId) {
        historyRepository.removeAllForComplaint(complaintId);
        notificationRepository.removeAllForComplaint(complaintId);
    }

    private void notify(Complaint complaint, String message) {
        notificationRepository.save(new Notification(complaint.getReportedBy().getId(), complaint.getId(), message));
    }

    private static String shorten(String s) {
        if (s == null) {
            return "";
        }
        return s.length() <= 60 ? s : s.substring(0, 57) + "...";
    }

    // ----------------------------------------------------------------- reads

    /**
     * Dated timeline for a complaint. Complaints created before history tracking
     * existed have no rows, so a best-effort timeline is derived from createdAt/updatedAt.
     */
    @Transactional(readOnly = true)
    public List<StatusHistoryDto> historyFor(Complaint complaint) {
        List<ComplaintStatusHistory> rows =
                historyRepository.findByComplaintIdOrderByChangedAtAsc(complaint.getId());

        List<StatusHistoryDto> result = new ArrayList<>();
        if (!rows.isEmpty()) {
            for (ComplaintStatusHistory h : rows) {
                result.add(new StatusHistoryDto(h.getStatus().name(), h.getStatus().getDisplayName(), h.getChangedAt()));
            }
            return result;
        }

        result.add(new StatusHistoryDto(ComplaintStatus.SUBMITTED.name(),
                ComplaintStatus.SUBMITTED.getDisplayName(), complaint.getCreatedAt()));
        if (complaint.getStatus() != ComplaintStatus.SUBMITTED) {
            result.add(new StatusHistoryDto(complaint.getStatus().name(),
                    complaint.getStatus().getDisplayName(), complaint.getUpdatedAt()));
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> notificationsFor(Long userId) {
        return notificationRepository.findTop50ByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(NotificationDto::from).toList();
    }

    @Transactional(readOnly = true)
    public long unreadCount(Long userId) {
        return notificationRepository.countByUserIdAndSeenFalse(userId);
    }

    @Transactional
    public void markRead(Long userId, Long notificationId) {
        Notification n = notificationRepository.findByIdAndUserId(notificationId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        n.setSeen(true);
        notificationRepository.save(n);
    }

    @Transactional
    public void markAllRead(Long userId) {
        notificationRepository.markAllSeen(userId);
    }
}
