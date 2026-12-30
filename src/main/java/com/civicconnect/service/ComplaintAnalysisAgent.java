
package com.civicconnect.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
public class ComplaintAnalysisAgent {

    private final GeminiService geminiService;

    public ComplaintAnalysisAgent(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    public String analyze(
            String title,
            String description,
            String category,
            MultipartFile image
    ) throws IOException {

        String prompt = """
                You are Agent 1: Complaint Validation Agent of CivicConnect.

                Your responsibility is to validate the citizen's complaint
                before any other AI agent can process it.

                TITLE:
                %s

                DESCRIPTION:
                %s

                CITIZEN SELECTED CATEGORY:
                %s

                VALIDATION RULES:

                1. Understand the actual problem described by the citizen.

                2. Check whether the selected category genuinely matches
                   the actual problem.

                3. Do not consider a category correct simply because
                   the complaint contains related keywords.

                4. Check whether the description provides enough information
                   to understand the actual problem.

                5. Mark descriptionClear as false when the description is
                   vague, incomplete, contradictory or insufficient to
                   identify the actual problem.

                6. If an image is provided, inspect its actual visual content.

                7. Check whether the image supports the complaint description.

                8. Never invent visual evidence.

                9. If the selected category is incorrect, set
                   citizenCorrectionRequired to true.

                10. If the image clearly contradicts the complaint,
                    set citizenCorrectionRequired to true.

                11. If the description is unclear but the category is
                    reasonably identifiable, do not automatically reject
                    the complaint. Set descriptionClear to false.

                12. If no image is provided, imageMatches must be true.
                    Missing images alone must never invalidate a complaint.

                13. Never silently change the citizen's selected category.

                14. Never allow an uncertain category match to be marked
                    as correct merely to continue processing.

                CATEGORY VALIDATION EXAMPLES:

                Example 1:
                Selected category: ROAD_DAMAGE
                Description: There is a large pothole on the road.
                categoryMatches: true

                Example 2:
                Selected category: WATER_LEAKAGE
                Description: There is a large pothole on the road.
                categoryMatches: false
                recommendedCategory: ROAD_DAMAGE
                citizenCorrectionRequired: true

                Example 3:
                Selected category: ROAD_DAMAGE
                Description: Something is wrong near my street.
                categoryMatches: false
                descriptionClear: false
                citizenCorrectionRequired: true

                Example 4:
                Selected category: ROAD_DAMAGE
                Description: There are small cracks on the road.
                categoryMatches: true
                descriptionClear: true

                Return ONLY valid JSON in this exact structure:

                {
                  "summary": "Short summary of the actual complaint",
                  "categoryMatches": true,
                  "imageMatches": true,
                  "descriptionClear": true,
                  "citizenCorrectionRequired": false,
                  "recommendedCategory": "ROAD_DAMAGE",
                  "reason": "Explain the validation result"
                }

                Return boolean values as actual JSON booleans.
                Do not include Markdown.
                Do not include text outside the JSON.
                """.formatted(title, description, category);

        if (image != null && !image.isEmpty()) {
            return geminiService.askGeminiWithImage(
                    prompt,
                    image.getBytes(),
                    image.getContentType()
            );
        }

        return geminiService.askGemini(prompt);
    }
}
