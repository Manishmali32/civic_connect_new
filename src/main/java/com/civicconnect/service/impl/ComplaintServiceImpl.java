
package com.civicconnect.service.impl;

import com.civicconnect.dto.ComplaintRequest;
import com.civicconnect.entity.Complaint;
import com.civicconnect.entity.ComplaintCategory;
import com.civicconnect.entity.ComplaintStatus;
import com.civicconnect.entity.Department;
import com.civicconnect.entity.User;
import com.civicconnect.exception.ResourceNotFoundException;
import com.civicconnect.repository.ComplaintRepository;
import com.civicconnect.repository.DepartmentRepository;
import com.civicconnect.service.ComplaintService;
import com.civicconnect.service.ComplaintTrackingService;
import com.civicconnect.service.EmailService;
import com.civicconnect.service.FileStorageService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ComplaintServiceImpl implements ComplaintService {

    /** Matches the complaints.location_address column length. */
    private static final int MAX_ADDRESS_LENGTH = 255;

    private final ComplaintRepository complaintRepository;
    private final DepartmentRepository departmentRepository;
    private final FileStorageService fileStorageService;
    private final EmailService emailService;
    private final ComplaintTrackingService trackingService;

    public ComplaintServiceImpl(
            ComplaintRepository complaintRepository,
            DepartmentRepository departmentRepository,
            FileStorageService fileStorageService,
            EmailService emailService,
            ComplaintTrackingService trackingService) {

        this.complaintRepository = complaintRepository;
        this.departmentRepository = departmentRepository;
        this.fileStorageService = fileStorageService;
        this.emailService = emailService;
        this.trackingService = trackingService;
    }

    @Override
    @Transactional
    public Complaint submitComplaint(ComplaintRequest request, User citizen) {

        Complaint complaint = new Complaint();

        complaint.setTitle(request.getTitle());
        complaint.setDescription(request.getDescription());
        complaint.setCategory(request.getCategory());
        complaint.setLatitude(request.getLatitude());
        complaint.setLongitude(request.getLongitude());
        // Reverse-geocoded addresses can be longer than the column; never fail a submission over it.
        complaint.setLocationAddress(abbreviate(request.getLocationAddress(), MAX_ADDRESS_LENGTH));
        complaint.setReportedBy(citizen);
        complaint.setStatus(ComplaintStatus.SUBMITTED);

        if (request.getImage() != null && !request.getImage().isEmpty()) {
            String imagePath = fileStorageService.store(request.getImage());
            complaint.setImagePath(imagePath);
        }

        Complaint saved = complaintRepository.save(complaint);
        trackingService.recordSubmitted(saved);
        return saved;
    }

    @Override
    public List<Complaint> getComplaintsForUser(User user) {
        return complaintRepository.findByReportedByOrderByCreatedAtDesc(user);
    }

    @Override
    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAllByOrderByCreatedAtDesc();
    }

    @Override
    public Complaint getById(Long id) {
        return complaintRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Complaint not found with id: " + id
                        ));
    }

    @Override
    @Transactional
    public Complaint updateStatus(Long complaintId, ComplaintStatus newStatus) {

        Complaint complaint = getById(complaintId);
        ComplaintStatus previous = complaint.getStatus();
        complaint.setStatus(newStatus);

        Complaint saved = complaintRepository.save(complaint);

        if (previous != newStatus) {
            trackingService.recordStatusChange(saved);
        }

        emailService.sendStatusUpdateEmail(saved);

        return saved;
    }

    @Override
    @Transactional
    public Complaint assignDepartment(Long complaintId, Long departmentId) {

        Complaint complaint = getById(complaintId);
        Department previous = complaint.getDepartment();

        Department next = null;
        if (departmentId != null) {
            next = departmentRepository.findById(departmentId)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Department not found with id: " + departmentId));
        }

        complaint.setDepartment(next);
        Complaint saved = complaintRepository.save(complaint);

        boolean changed = next != null && (previous == null || !previous.getId().equals(next.getId()));
        if (changed) {
            trackingService.recordDepartmentAssigned(saved);
        }
        return saved;
    }

    @Override
    @Transactional
    public void deleteComplaint(Long id) {

        Complaint complaint = getById(id);

        trackingService.deleteFor(id);
        complaintRepository.delete(complaint);
    }

    @Override
    public List<Complaint> searchAndFilter(
            String keyword,
            ComplaintCategory category,
            ComplaintStatus status) {

        String cleanKeyword =
                (keyword == null) ? "" : keyword.trim();

        return complaintRepository.searchAndFilter(
                cleanKeyword,
                category,
                status
        );
    }

    @Override
    public long countByStatus(ComplaintStatus status) {
        return complaintRepository.countByStatus(status);
    }

    @Override
    public long countAll() {
        return complaintRepository.count();
    }

    private static String abbreviate(String value, int max) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        if (trimmed.isEmpty()) {
            return null;
        }
        return trimmed.length() <= max ? trimmed : trimmed.substring(0, max - 3) + "...";
    }
}
