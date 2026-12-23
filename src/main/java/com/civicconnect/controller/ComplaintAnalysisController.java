
package com.civicconnect.controller;

import com.civicconnect.service.ComplaintAnalysisService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class ComplaintAnalysisController {

    private final ComplaintAnalysisService analysisService;

    public ComplaintAnalysisController(ComplaintAnalysisService analysisService) {
        this.analysisService = analysisService;
    }

    @PostMapping("/analyze-complaint")
    public String analyzeComplaint(@RequestBody ComplaintRequest request) {

        return analysisService.analyzeComplaint(
                request.getTitle(),
                request.getDescription(),
                request.getCategory()
        );
    }

    public static class ComplaintRequest {

        private String title;
        private String description;
        private String category;

        public String getTitle() {
            return title;
        }

        public String getDescription() {
            return description;
        }

        public String getCategory() {
            return category;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public void setCategory(String category) {
            this.category = category;
        }
    }
}
