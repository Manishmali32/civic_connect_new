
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
                You are the Department Assignment and Validation Agent.

                Complaint Analysis:
                %s

                Priority Analysis:
                %s

                Available departments in the database:
                %s

                Your responsibilities:
                1. Understand the complaint context.
                2. Select the most appropriate available department.
                3. Verify that your recommendation exists in the available list.
                4. If no suitable department exists, flag uncertainty.
                5. Do not invent department names.

                Return ONLY valid JSON:
                {
                  "departmentName": "",
                  "departmentFound": true,
                  "requiresHumanReview": false,
                  "reasoning": ""
                }
                """.formatted(
                complaintAnalysis,
                priorityAnalysis,
                availableDepartments
        );

        return geminiService.askGemini(prompt);
    }
}
