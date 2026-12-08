
package com.civicconnect.controller;

import com.civicconnect.service.AiComplaintService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiComplaintController {

    private final AiComplaintService aiComplaintService;

    public AiComplaintController(
            AiComplaintService aiComplaintService) {
        this.aiComplaintService = aiComplaintService;
    }

    @PostMapping("/suggest-category")
    public ResponseEntity<?> suggestCategory(
            @RequestBody CategoryRequest request) {

        if (request == null
                || request.title() == null
                || request.description() == null
                || request.title().isBlank()
                || request.description().isBlank()) {

            return ResponseEntity.badRequest().body(
                    new CategoryResponse(
                            null,
                            "Title and description are required."));
        }

        try {
            String category = aiComplaintService.suggestCategory(
                    request.title().trim(),
                    request.description().trim());

            return ResponseEntity.ok(
                    new CategoryResponse(category, null));

        } catch (IllegalStateException e) {
            return ResponseEntity.status(
                    HttpStatus.BAD_GATEWAY).body(
                    new CategoryResponse(
                            null,
                            "AI service request failed. Check the server configuration and logs."));
        }
    }

    public record CategoryRequest(
            String title,
            String description) {
    }

    public record CategoryResponse(
            String category,
            String error) {
    }
}
