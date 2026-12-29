
package com.civicconnect.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.stereotype.Service;

@Service
public class ComplaintAnalysisService {

    private final GeminiService geminiService;
    private final DepartmentVerificationAgent departmentAgent;
    private final ObjectMapper objectMapper;

    public ComplaintAnalysisService(
            GeminiService geminiService,
            DepartmentVerificationAgent departmentAgent,
            ObjectMapper objectMapper) {

        this.geminiService = geminiService;
        this.departmentAgent = departmentAgent;
        this.objectMapper = objectMapper;
    }

    public String analyzeComplaint(
            String title,
            String description,
            String category) {

        String departments = departmentAgent.getAvailableDepartments();

        String prompt = """
                You are the AI Complaint Analysis Agent for CivicConnect.

                Analyze the complaint.

                Title: %s
                Description: %s
                Selected Category: %s

                AVAILABLE DEPARTMENTS FROM CIVICCONNECT DATABASE:
                %s

                Tasks:
                1. Summarize the complaint.
                2. Check whether the selected category is correct.
                3. Recommend the correct category.
                4. Determine priority: LOW, MEDIUM, HIGH or CRITICAL.
                5. Select the most suitable department from the database list.
                6. Recommend an action.
                7. Give confidenceScore between 0 and 100.
                8. Explain your reasoning.
                9. Decide whether human review is required.

                PRIORITY RULES:
                - LOW: Minor civic issue.
                - MEDIUM: Normal civic issue.
                - HIGH: Significant public safety risk.
                - CRITICAL: Immediate danger to life or serious public safety emergency.

                IMPORTANT:
                - Never invent a department.
                - responsibleDepartment MUST exactly match a database department.
                - If uncertain, choose General Administration only if available.
                - Do not invent missing complaint details.
                - CRITICAL complaints require human review.
                - Uncertain analysis requires human review.

                Return ONLY valid JSON:
                {
                  "summary": "Complaint summary",
                  "selectedCategory": "%s",
                  "categoryCorrect": true,
                  "recommendedCategory": "Recommended category",
                  "priority": "MEDIUM",
                  "responsibleDepartment": "Exact database department name",
                  "confidenceScore": 95,
                  "reasoning": "Explanation",
                  "recommendedAction": "Action",
                  "requiresHumanReview": false
                }
                """.formatted(
                title,
                description,
                category,
                departments,
                category
        );

        try {
            String response = geminiService.askGemini(prompt);

            ObjectNode result =
                    (ObjectNode) objectMapper.readTree(response);

            String aiDepartment =
                    result.path("responsibleDepartment").asText();

            String verifiedDepartment =
                    departmentAgent.verifyDepartment(aiDepartment);

            result.put("responsibleDepartment", verifiedDepartment);

            return objectMapper.writeValueAsString(result);

        } catch (Exception e) {
            throw new RuntimeException(
                    "Complaint analysis or department verification failed", e);
        }
    }
}
