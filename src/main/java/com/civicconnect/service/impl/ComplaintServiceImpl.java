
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
import com.civicconnect.service.OrchestratorAgent;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;
import java.util.Map;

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
    private final OrchestratorAgent orchestratorAgent;
    private final ObjectMapper objectMapper;

    public ComplaintServiceImpl(
            ComplaintRepository complaintRepository,
            DepartmentRepository departmentRepository,
            FileStorageService fileStorageService,
            EmailService emailService,
            ComplaintTrackingService trackingService,
            OrchestratorAgent orchestratorAgent,
            ObjectMapper objectMapper) {

        this.complaintRepository = complaintRepository;
        this.departmentRepository = departmentRepository;
        this.fileStorageService = fileStorageService;
        this.emailService = emailService;
        this.trackingService = trackingService;
        this.orchestratorAgent = orchestratorAgent;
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

        analyzeAndAssignUsingAI(complaint, request);

        if (request.getImage() != null && !request.getImage().isEmpty()) {
            String imagePath = fileStorageService.store(request.getImage());
            complaint.setImagePath(imagePath);
        }

        Complaint saved = complaintRepository.save(complaint);

        trackingService.recordSubmitted(saved);

        if (saved.getDepartment() != null) {
            trackingService.recordDepartmentAssigned(saved);
        }

        emailService.sendPriorityEscalationEmail(saved);

        return saved;
    }

    private void analyzeAndAssignUsingAI(
            Complaint complaint,
            ComplaintRequest request) {

        try {
            Map<String, Object> aiResult =
                    orchestratorAgent.processComplaint(
                            complaint.getTitle(),
                            complaint.getDescription(),
                            complaint.getCategory().name(),
                            request.getImage()
                    );

            if (aiResult == null || aiResult.isEmpty()) {
                throw new IllegalStateException(
                        "AI orchestrator returned an empty response."
                );
            }

            JsonNode result = objectMapper.valueToTree(aiResult);

            JsonNode complaintAnalysis = getObjectNode(
                    result,
                    "complaintAnalysis",
                    "analysisResult",
                    "validationResult"
            );

            JsonNode priorityAnalysis = getObjectNode(
                    result,
                    "priorityAnalysis",
                    "priorityResult",
                    "riskAssessment"
            );

            JsonNode departmentAnalysis = getObjectNode(
                    result,
                    "departmentAnalysis",
                    "departmentAssignment",
                    "departmentResult"
            );

            String status = result.path("status").asText("");

            boolean categoryMatches =
                    readBoolean(result, complaintAnalysis,
                            "categoryMatches", "categoryCorrect");

            boolean imageMatches =
                    readBoolean(result, complaintAnalysis,
                            "imageMatches");

            boolean correctionRequired =
                    readBoolean(result, complaintAnalysis,
                            "citizenCorrectionRequired");

            if ("AWAITING_CITIZEN_CORRECTION".equalsIgnoreCase(status)
                    || correctionRequired
                    || hasFalseValue(result, complaintAnalysis,
                    "categoryMatches", "categoryCorrect")
                    || hasFalseValue(result, complaintAnalysis,
                    "imageMatches")) {

                String message = result.path("message").asText(
                        "Your complaint details do not match the selected category or image. Please correct them and submit again."
                );

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        message
                );
            }

            complaint.setAiAnalysisResult(
                    objectMapper.writeValueAsString(aiResult)
            );

            int confidence = readInteger(
                    result,
                    priorityAnalysis,
                    "confidenceScore"
            );

            complaint.setAiConfidenceScore(confidence);

            String priority = readText(
                    result,
                    priorityAnalysis,
                    "priority"
            ).toUpperCase(Locale.ROOT);

            if (priority.equals("LOW")
                    || priority.equals("MEDIUM")
                    || priority.equals("HIGH")
                    || priority.equals("CRITICAL")) {

                complaint.setPriority(priority);

            } else {
                complaint.setPriority("MEDIUM");
                complaint.setRequiresHumanReview(true);
            }

            boolean requiresHumanReview =
                    readBoolean(result, priorityAnalysis,
                            "requiresHumanReview");

            boolean descriptionClear =
                    readBoolean(result, complaintAnalysis,
                            "descriptionClear");

            if (confidence < MIN_AUTO_ASSIGN_CONFIDENCE
                    || "CRITICAL".equals(complaint.getPriority())
                    || !descriptionClear) {

                requiresHumanReview = true;
            }

            String departmentName = readText(
                    result,
                    departmentAnalysis,
                    "responsibleDepartment",
                    "departmentName",
                    "recommendedDepartment"
            );

            if (!departmentName.isBlank()) {

                Department department = departmentRepository
                        .findAllByOrderByNameAsc()
                        .stream()
                        .filter(d -> d.getName()
                                .equalsIgnoreCase(departmentName))
                        .findFirst()
                        .orElse(null);

                if (department != null) {
                    complaint.setDepartment(department);
                } else {
                    requiresHumanReview = true;

                    log.warn(
                            "AI recommended an unknown department: {}",
                            departmentName
                    );
                }

            } else {
                requiresHumanReview = true;
            }

            complaint.setRequiresHumanReview(requiresHumanReview);

            log.info(
                    "AI orchestration completed. Priority: {}, Confidence: {}, Human review: {}, Department: {}",
                    complaint.getPriority(),
                    confidence,
                    requiresHumanReview,
                    complaint.getDepartment() != null
                            ? complaint.getDepartment().getName()
                            : "Not assigned"
            );

        } catch (ResponseStatusException exception) {
            throw exception;

        } catch (Exception exception) {

            log.error(
                    "AI orchestration failed for complaint: {}",
                    complaint.getTitle(),
                    exception
            );

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "AI complaint analysis failed. Please try again."
            );
        }
    }

    private JsonNode getObjectNode(
            JsonNode root,
            String... fieldNames) {

        for (String fieldName : fieldNames) {

            JsonNode node = root.path(fieldName);

            if (node.isObject()) {
                return node;
            }

            if (node.isTextual()) {
                try {
                    JsonNode parsed = objectMapper.readTree(node.asText());

                    if (parsed != null && parsed.isObject()) {
                        return parsed;
                    }

                } catch (Exception ignored) {
                    log.debug("Could not parse AI result field: {}", fieldName);
                }
            }
        }

        return objectMapper.createObjectNode();
    }

    private boolean hasFalseValue(
            JsonNode root,
            JsonNode nested,
            String... fieldNames) {

        for (String fieldName : fieldNames) {

            if (root.has(fieldName)
                    && root.path(fieldName).isBoolean()
                    && !root.path(fieldName).asBoolean()) {
                return true;
            }

            if (nested.has(fieldName)
                    && nested.path(fieldName).isBoolean()
                    && !nested.path(fieldName).asBoolean()) {
                return true;
            }
        }

        return false;
    }

    private boolean readBoolean(
            JsonNode root,
            JsonNode nested,
            String... fieldNames) {

        for (String fieldName : fieldNames) {

            if (root.has(fieldName)
                    && root.path(fieldName).isBoolean()) {
                return root.path(fieldName).asBoolean();
            }

            if (nested.has(fieldName)
                    && nested.path(fieldName).isBoolean()) {
                return nested.path(fieldName).asBoolean();
            }
        }

        return false;
    }

    private int readInteger(
            JsonNode root,
            JsonNode nested,
            String fieldName) {

        if (root.has(fieldName) && root.path(fieldName).canConvertToInt()) {
            return root.path(fieldName).asInt();
        }

        if (nested.has(fieldName)
                && nested.path(fieldName).canConvertToInt()) {
            return nested.path(fieldName).asInt();
        }

        return 0;
    }

    private String readText(
            JsonNode root,
            JsonNode nested,
            String... fieldNames) {

        for (String fieldName : fieldNames) {

            String value = root.path(fieldName).asText("").trim();

            if (!value.isBlank()) {
                return value;
            }

            value = nested.path(fieldName).asText("").trim();

            if (!value.isBlank()) {
                return value;
            }
        }

        return "";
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
