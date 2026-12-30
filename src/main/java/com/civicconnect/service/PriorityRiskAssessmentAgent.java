
package com.civicconnect.service;

import org.springframework.stereotype.Service;

@Service
public class PriorityRiskAssessmentAgent {

    private final GeminiService geminiService;

    public PriorityRiskAssessmentAgent(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    public String assess(String complaintAnalysis) {

        String prompt = """
                You are Agent 2: Priority and Risk Assessment Agent
                of CivicConnect.

                You receive the validated complaint analysis from Agent 1.

                AGENT 1 ANALYSIS:
                %s

                YOUR RESPONSIBILITIES:

                1. Assess the urgency of the complaint.
                2. Identify potential public safety risks.
                3. Determine the appropriate priority.
                4. Evaluate the completeness and reliability of the
                   available complaint information.
                5. Calculate an evidence-based assessment confidence score.
                6. Identify complaints requiring human review.

                PRIORITY RULES:

                CRITICAL:
                Immediate danger to life or serious public safety.

                HIGH:
                Significant public infrastructure damage or risk
                requiring urgent attention.

                MEDIUM:
                A genuine civic problem requiring timely intervention
                but without immediate danger.

                LOW:
                Minor maintenance issues without immediate safety risk.

                CONFIDENCE SCORING RULES:

                Score from 0 to 100.

                90-100:
                Complaint information is clear, specific and sufficient.
                The problem and its urgency can be assessed confidently.

                80-89:
                Complaint is understandable, with minor missing details.

                60-79:
                Important details are missing or the urgency is uncertain.
                Human review is required.

                40-59:
                Significant ambiguity or insufficient evidence.
                Human review is required.

                0-39:
                The available information is highly insufficient
                for a reliable assessment.
                Human review is required.

                IMPORTANT:

                - Do not automatically assign 95 or 100.
                - Do not give high confidence simply because the category
                  matches.
                - Category correctness and assessment confidence are
                  two different things.
                - A correct category does not guarantee that the complaint
                  contains enough information to assess its urgency.
                - Do not invent facts or safety risks.
                - Missing images alone must not reduce confidence.
                - If descriptionClear is false, confidence must not exceed 79.
                - If important evidence is contradictory, confidence must
                  not exceed 59.
                - If the available information does not establish urgency,
                  do not invent urgency.

                HUMAN REVIEW:

                requiresHumanReview must be true when:
                - confidenceScore is below 80;
                - the complaint contains important uncertainty;
                - the available evidence is insufficient to assess risk.

                Return ONLY valid JSON:

                {
                  "priority": "LOW",
                  "confidenceScore": 70,
                  "requiresHumanReview": true,
                  "riskLevel": "LOW",
                  "reasoning": "",
                  "recommendedAction": ""
                }

                Return confidenceScore as an integer between 0 and 100.
                Return boolean values as actual JSON booleans.
                Do not include Markdown or text outside the JSON.
                """.formatted(complaintAnalysis);

        return geminiService.askGemini(prompt);
    }
}
