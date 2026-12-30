
package com.civicconnect.service;

import com.google.genai.Client;
import com.google.genai.types.Content;
import com.google.genai.types.GenerateContentResponse;
import com.google.genai.types.Part;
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

        return response.text();
    }

    public String askGeminiWithImage(
            String prompt,
            byte[] imageBytes,
            String mimeType
    ) {

        Content content = Content.fromParts(
                Part.fromText(prompt),
                Part.fromBytes(imageBytes, mimeType)
        );

        GenerateContentResponse response = client.models.generateContent(
                "gemini-3.5-flash-lite",
                content,
                null
        );

        return response.text();
    }
}
