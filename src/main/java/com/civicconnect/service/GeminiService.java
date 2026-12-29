
package com.civicconnect.service;

import com.google.genai.Client;
import com.google.genai.types.GenerateContentResponse;
import org.springframework.stereotype.Service;

@Service
public class GeminiService {

    private final Client client = new Client();

    public String askGemini(String prompt) {

        GenerateContentResponse response = client.models.generateContent(
                "gemini-3.5-flash-lite",
                prompt,
                null
        );

        if (response == null || response.text() == null) {
            throw new RuntimeException("Gemini returned an empty response");
        }

        String result = response.text().trim();

        if (result.startsWith("```json")) {
            result = result.substring(7);
        } else if (result.startsWith("```")) {
            result = result.substring(3);
        }

        if (result.endsWith("```")) {
            result = result.substring(0, result.length() - 3);
        }

        return result.trim();
    }
}
