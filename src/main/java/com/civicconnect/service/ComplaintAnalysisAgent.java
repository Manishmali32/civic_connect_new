
package com.civicconnect.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
public class ComplaintAnalysisAgent {

    private static final Logger log =
            LoggerFactory.getLogger(ComplaintAnalysisAgent.class);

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

        boolean imageProvided = image != null && !image.isEmpty();

        String prompt = """
                You are Agent 1 of CivicConnect:
                Complaint Validation and Image Authenticity Agent.

                Your job is to validate the complaint and examine the actual
                uploaded image before allowing other agents to process it.

                COMPLAINT TITLE:
                %s

                COMPLAINT DESCRIPTION:
                %s

                CITIZEN SELECTED CATEGORY:
                %s

                IMAGE PROVIDED:
                %s

                CATEGORY VALIDATION:

                1. Understand the actual problem described by the citizen.

                2. Check whether the selected category matches the actual
                   problem, not merely related keywords.

                3. If the category is incorrect, categoryMatches must be false
                   and citizenCorrectionRequired must be true.

                4. Never silently change the citizen's selected category.

                DESCRIPTION VALIDATION:

                5. Check whether the description is clear and sufficient.

                6. If the description is vague or incomplete, set
                   descriptionClear to false.

                IMAGE RELEVANCE VALIDATION:

                7. Examine the actual uploaded image.

                8. Check whether the image visually supports the complaint.

                9. If the image is unrelated to the complaint,
                   imageMatches must be false.

                10. Never invent visual evidence.

                IMAGE AUTHENTICITY VALIDATION:

                11. Assess whether the image appears to be an original
                    real-world photograph or synthetic/generated content.

                12. Look at the visual content for multiple indicators:
                    unnatural structures, inconsistent lighting, impossible
                    reflections, distorted objects, synthetic textures,
                    inconsistent backgrounds and other visual anomalies.

                13. Do not use the filename, file extension or MIME type
                    as evidence of image authenticity.

                14. Do not classify an image as AI-generated based on
                    one visual anomaly.

                15. If the image strongly appears AI-generated:
                    aiGeneratedImage = true
                    imageAuthenticity = "LIKELY_AI_GENERATED"
                    citizenCorrectionRequired = true
                    imageMatches = false

                16. If the image appears to be an illustration, synthetic
                    graphic or computer-generated scene rather than a
                    photograph:
                    aiGeneratedImage = true
                    imageAuthenticity = "LIKELY_SYNTHETIC"
                    citizenCorrectionRequired = true
                    imageMatches = false

                17. If the image appears to be a genuine photograph:
                    aiGeneratedImage = false
                    imageAuthenticity = "LIKELY_REAL"

                18. If authenticity cannot be determined:
                    aiGeneratedImage = false
                    imageAuthenticity = "UNCERTAIN"
                    requiresHumanReview = true

                19. Do not claim an uncertain image is AI-generated.

                20. Give imageAuthenticityConfidence as an integer from
                    0 to 100. This is your visual assessment confidence,
                    not a scientifically calibrated probability.

                NO IMAGE:

                21. If no image is provided:
                    imageMatches = true
                    aiGeneratedImage = false
                    imageAuthenticity = "NO_IMAGE"
                    imageAuthenticityConfidence = 0
                    requiresHumanReview = false

                FINAL DECISION:

                22. A likely AI-generated or synthetic image must be rejected.

                23. A mismatched category or unrelated image must require
                    citizen correction.

                24. Uncertain authenticity must require human review.

                25. Never mark an uncertain result as genuine just to
                    allow the complaint to proceed.

                Return ONLY valid JSON in this exact structure:

                {
                  "summary": "Short summary of complaint",
                  "categoryMatches": true,
                  "imageMatches": true,
                  "descriptionClear": true,
                  "citizenCorrectionRequired": false,
                  "recommendedCategory": "ROAD_DAMAGE",
                  "imageAuthenticity": "LIKELY_REAL",
                  "aiGeneratedImage": false,
                  "imageAuthenticityConfidence": 90,
                  "requiresHumanReview": false,
                  "reason": "Explain the validation decision"
                }

                Allowed imageAuthenticity values:
                LIKELY_REAL
                LIKELY_AI_GENERATED
                LIKELY_SYNTHETIC
                UNCERTAIN
                NO_IMAGE

                Return actual JSON booleans and an integer confidence.
                Do not return Markdown or text outside the JSON.
                """.formatted(
                title,
                description,
                category,
                imageProvided ? "YES" : "NO"
        );

        if (!imageProvided) {
            log.info("Agent 1: No image supplied. Validating complaint text.");
            return geminiService.askGemini(prompt);
        }

        log.info("Agent 1: Sending actual image content to Gemini.");

        return geminiService.askGeminiWithImage(
                prompt,
                image.getBytes(),
                image.getContentType()
        );
    }
}
