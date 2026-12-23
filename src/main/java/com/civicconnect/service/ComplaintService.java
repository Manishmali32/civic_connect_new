package com.civicconnect.service;

import com.civicconnect.dto.ComplaintRequest;
import com.civicconnect.entity.Complaint;
import com.civicconnect.entity.ComplaintCategory;
import com.civicconnect.entity.ComplaintStatus;
import com.civicconnect.entity.User;

import java.util.List;

public interface ComplaintService {

    Complaint submitComplaint(ComplaintRequest request, User citizen);

    List<Complaint> getComplaintsForUser(User user);

    List<Complaint> getAllComplaints();

    Complaint getById(Long id);

    Complaint updateStatus(Long complaintId, ComplaintStatus newStatus);

    /** Assigns (or, with a null departmentId, clears) the department of a complaint. */
    Complaint assignDepartment(Long complaintId, Long departmentId);

    void deleteComplaint(Long id);

    List<Complaint> searchAndFilter(String keyword, ComplaintCategory category, ComplaintStatus status);

    long countByStatus(ComplaintStatus status);

    long countAll();
}
