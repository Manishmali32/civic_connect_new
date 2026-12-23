
package com.civicconnect.controller;

import com.civicconnect.service.GeminiService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class GeminiController {

    private final GeminiService geminiService;

    public GeminiController(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    @PostMapping("/test")
    public Map<String, String> testGemini(@RequestBody Map<String, String> request) {

        String prompt = request.get("prompt");

        String response = geminiService.askGemini(prompt);

        return Map.of("response", response);
    }
}
