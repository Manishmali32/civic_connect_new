package com.civicconnect.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * One row per status a complaint has entered, so the tracking page can show
 * a dated timeline. The complaint is referenced by plain id on purpose: it keeps
 * the table independent of lazy loading (open-in-view is disabled).
 */
@Entity
@Table(name = "complaint_status_history")
@Getter
@Setter
@NoArgsConstructor
public class ComplaintStatusHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "complaint_id", nullable = false)
    private Long complaintId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ComplaintStatus status;

    @Column(name = "changed_at", nullable = false)
    private LocalDateTime changedAt;

    public ComplaintStatusHistory(Long complaintId, ComplaintStatus status, LocalDateTime changedAt) {
        this.complaintId = complaintId;
        this.status = status;
        this.changedAt = changedAt;
    }
}
