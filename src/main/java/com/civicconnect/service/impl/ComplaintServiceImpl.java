
package com.civicconnect.service.impl;

import com.civicconnect.dto.ComplaintRequest;
import com.civicconnect.entity.Complaint;
import com.civicconnect.entity.ComplaintCategory;
import com.civicconnect.entity.ComplaintStatus;
import com.civicconnect.entity.User;
import com.civicconnect.exception.ResourceNotFoundException;
import com.civicconnect.repository.ComplaintRepository;
import com.civicconnect.service.ComplaintService;
import com.civicconnect.service.EmailService;
import com.civicconnect.service.FileStorageService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ComplaintServiceImpl implements ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final FileStorageService fileStorageService;
    private final EmailService emailService;

    public ComplaintServiceImpl(
            ComplaintRepository complaintRepository,
            FileStorageService fileStorageService,
            EmailService emailService) {

        this.complaintRepository = complaintRepository;
        this.fileStorageService = fileStorageService;
        this.emailService = emailService;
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
        complaint.setLocationAddress(request.getLocationAddress());
        complaint.setReportedBy(citizen);
        complaint.setStatus(ComplaintStatus.SUBMITTED);

        if (request.getImage() != null && !request.getImage().isEmpty()) {
            String imagePath = fileStorageService.store(request.getImage());
            complaint.setImagePath(imagePath);
        }

        return complaintRepository.save(complaint);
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
        complaint.setStatus(newStatus);

        Complaint saved = complaintRepository.save(complaint);

        emailService.sendStatusUpdateEmail(saved);

        return saved;
    }

    @Override
    @Transactional
    public void deleteComplaint(Long id) {

        Complaint complaint = getById(id);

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
}
