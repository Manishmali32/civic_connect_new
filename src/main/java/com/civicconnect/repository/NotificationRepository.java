package com.civicconnect.repository;

import com.civicconnect.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findTop50ByUserIdOrderByCreatedAtDesc(Long userId);

    long countByUserIdAndSeenFalse(Long userId);

    Optional<Notification> findByIdAndUserId(Long id, Long userId);

    @Modifying
    @Query("UPDATE Notification n SET n.seen = true WHERE n.userId = :userId AND n.seen = false")
    int markAllSeen(@Param("userId") Long userId);

    @Modifying
    @Query("DELETE FROM Notification n WHERE n.complaintId = :complaintId")
    void removeAllForComplaint(@Param("complaintId") Long complaintId);
}
