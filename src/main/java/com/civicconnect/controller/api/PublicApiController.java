package com.civicconnect.controller.api;

import com.civicconnect.entity.ComplaintStatus;
import com.civicconnect.service.ComplaintService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Unauthenticated endpoints used by the React landing page.
 */
@RestController
@RequestMapping("/api/public")
public class PublicApiController {

    private final ComplaintService complaintService;

    public PublicApiController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    /** Same three numbers the Thymeleaf landing page shows. */
    @GetMapping("/stats")
    public PublicStats stats() {
        return new PublicStats(
                complaintService.countAll(),
                complaintService.countByStatus(ComplaintStatus.RESOLVED),
                complaintService.countByStatus(ComplaintStatus.IN_PROGRESS));
    }

    /**
     * Does nothing except make Spring write the XSRF-TOKEN cookie. The React app
     * calls it before login/registration so its first POST carries a valid token.
     */
    @GetMapping("/csrf")
    public ResponseEntity<Void> csrf() {
        return ResponseEntity.noContent().build();
    }

    public record PublicStats(long totalComplaints, long resolvedComplaints, long inProgressComplaints) {
    }
}
