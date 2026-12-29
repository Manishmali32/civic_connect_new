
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
import com.civicconnect.service.ComplaintAnalysisService;
import com.civicconnect.service.ComplaintService;
import com.civicconnect.service.ComplaintTrackingService;
import com.civicconnect.service.EmailService;
import com.civicconnect.service.FileStorageService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class ComplaintServiceImpl implements ComplaintService {

    private static final Logger log =
            LoggerFactory.getLogger(ComplaintServiceImpl.class);

    private static final int MIN_AUTO_ASSIGN_CONFIDENCE = 80;

    private final ComplaintRepository complaintRepository;
    private final DepartmentRepository departmentRepository;
    private final FileStorageService fileStorageService;
    private final EmailService emailService;
    private final ComplaintTrackingService trackingService;
    private final ComplaintAnalysisService complaintAnalysisService;
    private final ObjectMapper objectMapper;

    public ComplaintServiceImpl(
            ComplaintRepository complaintRepository,
            DepartmentRepository departmentRepository,
            FileStorageService fileStorageService,
            EmailService emailService,
            ComplaintTrackingService trackingService,
            ComplaintAnalysisService complaintAnalysisService,
            ObjectMapper objectMapper) {

        this.complaintRepository = complaintRepository;
        this.departmentRepository = departmentRepository;
        this.fileStorageService = fileStorageService;
        this.emailService = emailService;
        this.trackingService = trackingService;
        this.complaintAnalysisService = complaintAnalysisService;
        this.objectMapper = objectMapper;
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
        complaint.setReportedBy(citizen);
        complaint.setStatus(ComplaintStatus.SUBMITTED);
        complaint.setPriority("MEDIUM");
        complaint.setRequiresHumanReview(false);

        if (request.getImage() != null && !request.getImage().isEmpty()) {
            String imagePath = fileStorageService.store(request.getImage());
            complaint.setImagePath(imagePath);
        }

        analyzeAndAssignUsingAI(complaint);

        Complaint saved = complaintRepository.save(complaint);

        trackingService.recordSubmitted(saved);

        if (saved.getDepartment() != null) {
            trackingService.recordDepartmentAssigned(saved);
        }

        emailService.sendPriorityEscalationEmail(saved);

        return saved;
    }

    private void analyzeAndAssignUsingAI(Complaint complaint) {

        try {
            String analysis = complaintAnalysisService.analyzeComplaint(
                    complaint.getTitle(),
                    complaint.getDescription(),
                    complaint.getCategory().name()
            );

            JsonNode result = objectMapper.readTree(analysis);

            int confidence = result.path("confidenceScore").asInt(0);

            applyRecommendedPriority(result, complaint);

            boolean requiresHumanReview =
                    result.path("requiresHumanReview").asBoolean(true);

            if (confidence < MIN_AUTO_ASSIGN_CONFIDENCE
                    || "CRITICAL".equals(complaint.getPriority())) {
                requiresHumanReview = true;
            }

            complaint.setRequiresHumanReview(requiresHumanReview);

            if (requiresHumanReview) {
                log.info(
                        "Human review required. Priority: {}, Confidence: {}",
                        complaint.getPriority(),
                        confidence
                );
                return;
            }

            applyRecommendedCategory(result, complaint);
            assignRecommendedDepartment(result, complaint);

        } catch (Exception e) {

            complaint.setRequiresHumanReview(true);

            log.error(
                    "AI complaint analysis failed for complaint: {}",
                    complaint.getTitle(),
                    e
            );
        }
    }

    private void applyRecommendedPriority(
            JsonNode result,
            Complaint complaint) {

        String priority = result.path("priority")
                .asText("MEDIUM")
                .trim()
                .toUpperCase(Locale.ROOT);

        if (priority.equals("LOW")
                || priority.equals("MEDIUM")
                || priority.equals("HIGH")
                || priority.equals("CRITICAL")) {

            complaint.setPriority(priority);
            log.info("AI priority assigned: {}", priority);

        } else {
            log.warn("Invalid AI priority received: {}", priority);
        }
    }

    private void applyRecommendedCategory(
            JsonNode result,
            Complaint complaint) {

        boolean categoryCorrect =
                result.path("categoryCorrect").asBoolean(true);

        if (categoryCorrect) {
            return;
        }

        String recommendedCategory = result.path("recommendedCategory")
                .asText("")
                .toLowerCase(Locale.ROOT);

        ComplaintCategory correctedCategory = null;

        if (recommendedCategory.contains("pothole")
                || recommendedCategory.contains("road")) {

            correctedCategory = ComplaintCategory.ROAD_DAMAGE;

        } else if (recommendedCategory.contains("drain")
                || recommendedCategory.contains("sewage")) {

            correctedCategory = ComplaintCategory.DRAINAGE;

        } else if (recommendedCategory.contains("garbage")
                || recommendedCategory.contains("waste")) {

            correctedCategory = ComplaintCategory.GARBAGE;

        } else if (recommendedCategory.contains("water")) {

            correctedCategory = ComplaintCategory.WATER_LEAKAGE;

        } else if (recommendedCategory.contains("street light")
                || recommendedCategory.contains("streetlight")) {

            correctedCategory = ComplaintCategory.STREET_LIGHT;

        } else if (recommendedCategory.contains("traffic")
                || recommendedCategory.contains("signal")) {

            correctedCategory = ComplaintCategory.TRAFFIC_SIGNAL;
        }

        if (correctedCategory != null) {
            complaint.setCategory(correctedCategory);
            log.info("AI corrected category to: {}", correctedCategory);
        }
    }

    private void assignRecommendedDepartment(
            JsonNode result,
            Complaint complaint) {

        String departmentName =
                result.path("responsibleDepartment").asText("").trim();

        if (departmentName.isBlank()) {
            return;
        }

        Department department = departmentRepository
                .findAllByOrderByNameAsc()
                .stream()
                .filter(d -> d.getName().equalsIgnoreCase(departmentName))
                .findFirst()
                .orElse(null);

        if (department != null) {
            complaint.setDepartment(department);
            log.info("AI assigned department: {}", department.getName());
        } else {
            log.warn("AI recommended department not found: {}", departmentName);
        }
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
                                "Complaint not found with id: " + id));
    }

    @Override
    @Transactional
    public Complaint updateStatus(
            Long complaintId,
            ComplaintStatus newStatus) {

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
    public Complaint assignDepartment(
            Long complaintId,
            Long departmentId) {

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

        boolean changed = next != null
                && (previous == null
                || !previous.getId().equals(next.getId()));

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
}
