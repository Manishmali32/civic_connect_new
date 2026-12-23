package com.civicconnect.repository;

import com.civicconnect.entity.ComplaintStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ComplaintStatusHistoryRepository extends JpaRepository<ComplaintStatusHistory, Long> {

    List<ComplaintStatusHistory> findByComplaintIdOrderByChangedAtAsc(Long complaintId);

    @Modifying
    @Query("DELETE FROM ComplaintStatusHistory h WHERE h.complaintId = :complaintId")
    void removeAllForComplaint(@Param("complaintId") Long complaintId);
}
