
package com.civicconnect.service;

import org.springframework.stereotype.Service;

@Service
public class ComplaintAnalysisService {

    private final GeminiService geminiService;

    public ComplaintAnalysisService(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    public String analyzeComplaint(String title, String description, String category) {

        String prompt = """
                You are a complaint analysis assistant for CivicConnect.

                Analyze this citizen complaint:

                Title: %s
                Description: %s
                Selected Category: %s

                Provide:
                1. Complaint Summary
                2. Category Verification
                3. Recommended Category
                4. Priority (LOW, MEDIUM, HIGH)
                5. Responsible Government Department
                6. Recommended Action

                Give a clear and structured response.
                """.formatted(title, description, category);

        return geminiService.askGemini(prompt);
    }
}
