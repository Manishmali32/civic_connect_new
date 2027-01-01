
package com.civicconnect.service;

import com.civicconnect.entity.Department;
import com.civicconnect.repository.DepartmentRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Service
public class OrchestratorAgent {

    private static final Logger log =
            LoggerFactory.getLogger(OrchestratorAgent.class);

    private static final int MIN_CONFIDENCE = 80;

    private static final Set<String> LEVELS =
            Set.of("LOW", "MEDIUM", "HIGH", "CRITICAL");

    private final ComplaintAnalysisAgent complaintAnalysisAgent;
    private final PriorityRiskAssessmentAgent priorityRiskAssessmentAgent;
    private final DepartmentAssignmentAgent departmentAssignmentAgent;
    private final FinalComplaintAnalysisAgent finalComplaintAnalysisAgent;
    private final DepartmentRepository departmentRepository;
    private final ObjectMapper objectMapper;

    public OrchestratorAgent(
            ComplaintAnalysisAgent complaintAnalysisAgent,
            PriorityRiskAssessmentAgent priorityRiskAssessmentAgent,
            DepartmentAssignmentAgent departmentAssignmentAgent,
            FinalComplaintAnalysisAgent finalComplaintAnalysisAgent,
            DepartmentRepository departmentRepository,
            ObjectMapper objectMapper
    ) {
        this.complaintAnalysisAgent = complaintAnalysisAgent;
        this.priorityRiskAssessmentAgent = priorityRiskAssessmentAgent;
        this.departmentAssignmentAgent = departmentAssignmentAgent;
        this.finalComplaintAnalysisAgent = finalComplaintAnalysisAgent;
        this.departmentRepository = departmentRepository;
        this.objectMapper = objectMapper;
    }

    public Map<String, Object> processComplaint(
            String title,
            String description,
            String category,
            MultipartFile image
    ) throws IOException {

        JsonNode validation = parseObject(
                complaintAnalysisAgent.analyze(title, description, category, image),
                "Agent 1"
        );

        boolean hasImage = image != null && !image.isEmpty();

        boolean categoryMatches = requireBoolean(validation, "categoryMatches");
        boolean imageMatches = !hasImage || requireBoolean(validation, "imageMatches");
        boolean descriptionClear = requireBoolean(validation, "descriptionClear");
        boolean correctionRequired = requireBoolean(validation, "citizenCorrectionRequired");

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("complaintAnalysis", validation);
        result.put("selectedCategory", category);
        result.put("summary", text(validation, "summary"));
        result.put("categoryMatches", categoryMatches);
        result.put("categoryCorrect", categoryMatches);
        result.put("imageMatches", imageMatches);
        result.put("descriptionClear", descriptionClear);
        result.put("recommendedCategory", text(validation, "recommendedCategory"));
        result.put("reason", text(validation, "reason"));

        if (!categoryMatches || !imageMatches || correctionRequired) {
            result.put("citizenCorrectionRequired", true);
            result.put("requiresHumanReview", false);
            result.put("status", "AWAITING_CITIZEN_CORRECTION");
            result.put("message", correctionMessage(
                    categoryMatches,
                    imageMatches,
                    text(validation, "reason")
            ));
            return result;
        }

        result.put("citizenCorrectionRequired", false);

        List<String> reviewReasons = new ArrayList<>();

        if (!descriptionClear) {
            reviewReasons.add("The complaint description is unclear.");
        }

        ObjectNode context = objectMapper.createObjectNode();
        context.put("title", title);
        context.put("description", description);
        context.put("selectedCategory", category);
        context.set("analysis", validation);

        JsonNode priority = assessPriority(context, result, reviewReasons);

        JsonNode department = assignDepartment(
                context,
                priority,
                result,
                reviewReasons
        );

        generateFinalAnalysis(
                context,
                validation,
                priority,
                department,
                result,
                reviewReasons
        );

        boolean requiresHumanReview = !reviewReasons.isEmpty();

        result.put("reviewReasons", reviewReasons);
        result.put("requiresHumanReview", requiresHumanReview);

        if (requiresHumanReview) {
            result.put("status", "PENDING_ADMIN_REVIEW");
            result.put(
                    "message",
                    "Your complaint has been submitted for administrative review."
            );
        } else {
            result.put("status", "READY_FOR_ADMIN_APPROVAL");
            result.put(
                    "message",
                    "Your complaint has passed AI validation and assessment."
            );
        }

        return result;
    }

    private JsonNode assessPriority(
            JsonNode context,
            Map<String, Object> result,
            List<String> reviewReasons
    ) {
        try {
            JsonNode assessment = parseObject(
                    priorityRiskAssessmentAgent.assess(context.toString()),
                    "Agent 2"
            );

            result.put("priorityAssessment", assessment);

            String priority = level(assessment, "priority");
            String riskLevel = level(assessment, "riskLevel");
            JsonNode confidence = assessment.path("confidenceScore");

            if (priority.isEmpty()) {
                reviewReasons.add("The AI did not return a valid priority.");
            } else {
                result.put("priority", priority);
            }

            if (riskLevel.isEmpty()) {
                reviewReasons.add("The AI did not return a valid risk level.");
            } else {
                result.put("riskLevel", riskLevel);
            }

            if (!confidence.isIntegralNumber()
                    || confidence.asInt() < 0
                    || confidence.asInt() > 100) {
                reviewReasons.add(
                        "The AI did not return a valid confidence score."
                );
            } else {
                result.put("confidenceScore", confidence.asInt());

                if (confidence.asInt() < MIN_CONFIDENCE) {
                    reviewReasons.add(
                            "AI confidence is below " + MIN_CONFIDENCE + "."
                    );
                }
            }

            if ("CRITICAL".equals(priority)
                    || "CRITICAL".equals(riskLevel)) {
                reviewReasons.add(
                        "Critical complaints must be verified by an administrator."
                );
            }

            if (assessment.path("requiresHumanReview").asBoolean(true)) {
                reviewReasons.add(
                        "The priority assessment agent requested human review."
                );
            }

            result.put(
                    "recommendedAction",
                    text(assessment, "recommendedAction")
            );
            result.put("reasoning", text(assessment, "reasoning"));

            return assessment;

        } catch (IOException | RuntimeException exception) {
            log.error("Agent 2 failed", exception);
            reviewReasons.add(
                    "Priority and risk assessment could not be completed."
            );
            return objectMapper.createObjectNode();
        }
    }

    private JsonNode assignDepartment(
            JsonNode context,
            JsonNode priority,
            Map<String, Object> result,
            List<String> reviewReasons
    ) {
        try {
            JsonNode assignment = parseObject(
                    departmentAssignmentAgent.assign(
                            context.toString(),
                            priority.toString()
                    ),
                    "Agent 3"
            );

            result.put("departmentAssignment", assignment);

            String recommended = text(assignment, "departmentName");

            Department department = departmentRepository
                    .findAllByOrderByNameAsc()
                    .stream()
                    .filter(d -> d.getName().equalsIgnoreCase(recommended))
                    .findFirst()
                    .orElse(null);

            if (department == null
                    || !assignment.path("departmentFound").asBoolean(false)) {
                reviewReasons.add("No suitable department was found.");
            } else {
                result.put("responsibleDepartment", department.getName());
            }

            if (assignment.path("requiresHumanReview").asBoolean(true)) {
                reviewReasons.add("The department assignment is uncertain.");
            }

            return assignment;

        } catch (IOException | RuntimeException exception) {
            log.error("Agent 3 failed", exception);
            reviewReasons.add(
                    "Department assignment could not be completed."
            );
            return objectMapper.createObjectNode();
        }
    }

    private void generateFinalAnalysis(
            JsonNode context,
            JsonNode validation,
            JsonNode priority,
            JsonNode department,
            Map<String, Object> result,
            List<String> reviewReasons
    ) {
        try {
            ObjectNode finalContext = objectMapper.createObjectNode();

            finalContext.set("complaint", context);
            finalContext.set("agent1Validation", validation);
            finalContext.set("agent2PriorityAssessment", priority);
            finalContext.set("agent3DepartmentAssignment", department);

            Object confidenceValue = result.get("confidenceScore");

            int confidenceScore = confidenceValue instanceof Number number
                    ? number.intValue()
                    : 0;

            finalContext.put("confidenceScore", confidenceScore);

            finalContext.set(
                    "reviewReasons",
                    objectMapper.valueToTree(reviewReasons)
            );

            JsonNode finalAnalysis = parseObject(
                    finalComplaintAnalysisAgent.generateFinalAnalysis(
                            finalContext.toString()
                    ),
                    "Agent 4"
            );

            result.put("finalAnalysis", finalAnalysis);

            boolean adminAttentionRequired =
                    finalAnalysis.path("adminAttentionRequired")
                            .asBoolean(false);

            if (adminAttentionRequired) {
                String reason = text(
                        finalAnalysis,
                        "adminAttentionReason"
                );

                reviewReasons.add(
                        reason.isBlank()
                                ? "Agent 4 recommended administrator attention."
                                : reason
                );
            }

        } catch (IOException | RuntimeException exception) {
            log.error("Agent 4 failed", exception);

            reviewReasons.add(
                    "Final complaint analysis could not be completed."
            );
        }
    }

    private JsonNode parseObject(String response, String agent)
            throws JsonProcessingException {

        if (response == null || response.isBlank()) {
            throw new IllegalStateException(
                    agent + " returned an empty response."
            );
        }

        int start = response.indexOf('{');
        int end = response.lastIndexOf('}');

        if (start < 0 || end < start) {
            throw new IllegalStateException(
                    agent + " did not return a JSON object."
            );
        }

        return objectMapper.readTree(
                response.substring(start, end + 1)
        );
    }

    private boolean requireBoolean(JsonNode node, String field) {

        JsonNode value = node.path(field);

        if (!value.isBoolean()) {
            throw new IllegalStateException(
                    "Agent 1 did not return a valid value for " + field
            );
        }

        return value.asBoolean();
    }

    private String text(JsonNode node, String field) {

        JsonNode value = node.path(field);

        return value.isTextual()
                ? value.asText().trim()
                : "";
    }

    private String level(JsonNode node, String field) {

        String value = text(node, field).toUpperCase(Locale.ROOT);

        return LEVELS.contains(value) ? value : "";
    }

    private String correctionMessage(
            boolean categoryMatches,
            boolean imageMatches,
            String reason
    ) {
        String message;

        if (!categoryMatches) {
            message = "The selected category does not match your complaint.";
        } else if (!imageMatches) {
            message = "The uploaded image does not match your complaint.";
        } else {
            message = "Your complaint needs more accurate details.";
        }

        if (!reason.isBlank()) {
            message = message + " " + reason;
        }

        return message + " Please correct it and submit again.";
    }
}
