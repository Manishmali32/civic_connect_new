
package com.civicconnect.service;

import com.civicconnect.entity.Department;
import com.civicconnect.repository.DepartmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DepartmentAssignmentAgent {

    private final GeminiService geminiService;
    private final DepartmentRepository departmentRepository;

    public DepartmentAssignmentAgent(
            GeminiService geminiService,
            DepartmentRepository departmentRepository
    ) {
        this.geminiService = geminiService;
        this.departmentRepository = departmentRepository;
    }

    public String assign(String complaintAnalysis, String priorityAnalysis) {

        List<Department> departments =
                departmentRepository.findAllByOrderByNameAsc();

        String availableDepartments = departments.stream()
                .map(Department::getName)
                .collect(Collectors.joining(", "));

        String prompt = """
                You are an independent Department Assignment and Validation Agent
                in a civic complaint management system.

                COMPLAINT ANALYSIS:
                %s

                PRIORITY ANALYSIS:
                %s

                DEPARTMENTS THAT ACTUALLY EXIST IN THE DATABASE:
                %s

                YOUR TASK:

                1. Understand the actual problem described in the complaint.
                2. Identify which department is genuinely responsible for solving it.
                3. Compare that department with the database department list.
                4. Assign a department ONLY when an existing department is
                   genuinely responsible for the complaint.
                5. Do not select a department simply because it is the closest
                   available option.
                6. Do not use General Administration as a fallback.
                7. Do not invent department names.
                8. If no existing department is genuinely responsible,
                   set departmentFound to false.
                9. If departmentFound is false, departmentName must be empty
                   and requiresHumanReview must be true.
                10. If the assignment is uncertain, require human review.
                11. Never force an assignment to avoid rejection.

                IMPORTANT EXAMPLES:

                - A road pothole can be assigned to Roads Department if available.
                - A broken streetlight can be assigned to Electrical and Street
                  Lighting if available.
                - A stray animal control complaint must NOT automatically be
                  assigned to Waste Management or Roads Department.
                - A public health inspection complaint must NOT automatically
                  be assigned to Water Supply or Waste Management.
                - If the actual responsible department is absent from the
                  database, reject the assignment.

                Return ONLY valid JSON in this exact structure:

                {
                  "departmentName": "",
                  "departmentFound": false,
                  "requiresHumanReview": true,
                  "reasoning": "Explain why no suitable department exists."
                }

                When a suitable existing department is found, return its
                exact database name, departmentFound true, and explain why
                that department is responsible.

                Do not include markdown or text outside the JSON.
                """.formatted(
                complaintAnalysis,
                priorityAnalysis,
                availableDepartments
        );

        return geminiService.askGemini(prompt);
    }
}
