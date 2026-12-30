
package com.civicconnect.controller.api;

import com.civicconnect.entity.Complaint;
import com.civicconnect.entity.ComplaintCategory;
import com.civicconnect.entity.Department;
import com.civicconnect.repository.ComplaintRepository;
import com.civicconnect.repository.DepartmentRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/admin/human-review")
public class AdminHumanReviewController {

    private final ComplaintRepository complaintRepository;
    private final DepartmentRepository departmentRepository;

    public AdminHumanReviewController(
            ComplaintRepository complaintRepository,
            DepartmentRepository departmentRepository) {
        this.complaintRepository = complaintRepository;
        this.departmentRepository = departmentRepository;
    }

    @GetMapping("/pending")
    public List<ReviewDto> getPendingReviews() {
        return complaintRepository
                .findByRequiresHumanReviewTrueOrderByCreatedAtDesc()
                .stream()
                .map(this::toDto)
                .toList();
    }

    @PutMapping("/{id}/complete")
    @Transactional
    public ReviewDto completeReview(
            @PathVariable Long id,
            @Valid @RequestBody ReviewRequest request) {

        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Complaint not found"));

        if (!complaint.isRequiresHumanReview()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This complaint is not pending human review");
        }

        Department department = departmentRepository
                .findById(request.departmentId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid department"));

        complaint.setCategory(request.category());
        complaint.setDepartment(department);
        complaint.setHumanReviewDecision("APPROVED");
        complaint.setHumanReviewRemarks(request.remarks());
        complaint.setHumanReviewedAt(LocalDateTime.now());
        complaint.setRequiresHumanReview(false);

        Complaint saved = complaintRepository.save(complaint);

        return toDto(saved);
    }

    private ReviewDto toDto(Complaint complaint) {
        Department department = complaint.getDepartment();

        return new ReviewDto(
                complaint.getId(),
                complaint.getTitle(),
                complaint.getDescription(),
                complaint.getCategory(),
                complaint.getPriority(),
                complaint.getStatus().name(),
                department == null ? null : department.getId(),
                department == null ? null : department.getName(),
                complaint.getAiAnalysisResult(),
                complaint.getAiConfidenceScore(),
                complaint.getCreatedAt()
        );
    }

    public record ReviewRequest(
            @NotNull ComplaintCategory category,
            @NotNull Long departmentId,
            @Size(max = 1000) String remarks
    ) {}

    public record ReviewDto(
            Long id,
            String title,
            String description,
            ComplaintCategory category,
            String priority,
            String status,
            Long departmentId,
            String departmentName,
            String aiAnalysisResult,
            Integer aiConfidenceScore,
            LocalDateTime createdAt
    ) {}
}
