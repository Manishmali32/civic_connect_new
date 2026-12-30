
package com.civicconnect.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class OrchestratorAgent {

    private final ComplaintAnalysisAgent complaintAnalysisAgent;
    private final PriorityRiskAssessmentAgent priorityRiskAssessmentAgent;
    private final DepartmentAssignmentAgent departmentAssignmentAgent;
    private final ObjectMapper objectMapper;

    public OrchestratorAgent(
            ComplaintAnalysisAgent complaintAnalysisAgent,
            PriorityRiskAssessmentAgent priorityRiskAssessmentAgent,
            DepartmentAssignmentAgent departmentAssignmentAgent,
            ObjectMapper objectMapper
    ) {
        this.complaintAnalysisAgent = complaintAnalysisAgent;
        this.priorityRiskAssessmentAgent = priorityRiskAssessmentAgent;
        this.departmentAssignmentAgent = departmentAssignmentAgent;
        this.objectMapper = objectMapper;
    }

    public Map<String, Object> processComplaint(
            String title,
            String description,
            String category,
            MultipartFile image
    ) throws IOException {

        Map<String, Object> result = new LinkedHashMap<>();

        String complaintAnalysis = complaintAnalysisAgent.analyze(
                title,
                description,
                category,
                image
        );

        JsonNode validation = objectMapper.readTree(complaintAnalysis);

        result.put("complaintAnalysis", validation);

        boolean categoryMatches =
                validation.path("categoryMatches").asBoolean(false);

        boolean imageMatches =
                validation.path("imageMatches").asBoolean(false);

        boolean descriptionClear =
                validation.path("descriptionClear").asBoolean(false);

        boolean correctionRequired =
                validation.path("citizenCorrectionRequired").asBoolean(true);

        if (!categoryMatches || !imageMatches || correctionRequired) {
            result.put("status", "AWAITING_CITIZEN_CORRECTION");
            result.put("requiresHumanReview", false);
            result.put("message",
                    "Your complaint needs correction. Please review the selected category or complaint details.");
            return result;
        }

        String priorityAnalysis =
                priorityRiskAssessmentAgent.assess(complaintAnalysis);

        JsonNode priority = objectMapper.readTree(priorityAnalysis);

        result.put("priorityAssessment", priority);

        int confidenceScore =
                priority.path("confidenceScore").asInt(0);

        boolean requiresHumanReview =
                priority.path("requiresHumanReview").asBoolean(false);

        if (confidenceScore < 80 || !descriptionClear) {
            requiresHumanReview = true;
        }

        String departmentAnalysis =
                departmentAssignmentAgent.assign(
                        complaintAnalysis,
                        priorityAnalysis
                );

        JsonNode department =
                objectMapper.readTree(departmentAnalysis);

        result.put("departmentAssignment", department);

        boolean departmentUncertain =
                department.path("requiresHumanReview").asBoolean(false);

        if (departmentUncertain) {
            requiresHumanReview = true;
        }

        result.put("confidenceScore", confidenceScore);
        result.put("priority", priority.path("priority").asText("MEDIUM"));
        result.put("requiresHumanReview", requiresHumanReview);

        if (requiresHumanReview) {
            result.put("status", "PENDING_ADMIN_REVIEW");
            result.put("message",
                    "Your complaint has been submitted for administrative review.");
        } else {
            result.put("status", "READY_FOR_ADMIN_APPROVAL");
            result.put("message",
                    "Your complaint has passed AI validation and assessment.");
        }

        return result;
    }
}
