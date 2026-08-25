package com.civicconnect.controller;

import com.civicconnect.dto.StatusUpdateRequest;
import com.civicconnect.entity.Complaint;
import com.civicconnect.entity.ComplaintCategory;
import com.civicconnect.entity.ComplaintStatus;
import com.civicconnect.service.ComplaintService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Administrator dashboard: reviewing, searching, filtering, updating and
 * deleting citizen-submitted complaints.
 */
@Controller
@RequestMapping("/admin")
public class AdminController {

    private final ComplaintService complaintService;

    public AdminController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @GetMapping("/dashboard")
    public String dashboard(@RequestParam(required = false) String keyword,
                             @RequestParam(required = false) ComplaintCategory category,
                             @RequestParam(required = false) ComplaintStatus status,
                             Model model) {

        List<Complaint> complaints = complaintService.searchAndFilter(keyword, category, status);

        model.addAttribute("complaints", complaints);
        model.addAttribute("totalComplaints", complaintService.countAll());
        model.addAttribute("pendingComplaints",
                complaintService.countByStatus(ComplaintStatus.SUBMITTED) + complaintService.countByStatus(ComplaintStatus.IN_PROGRESS));
        model.addAttribute("resolvedComplaints", complaintService.countByStatus(ComplaintStatus.RESOLVED));
        model.addAttribute("categories", ComplaintCategory.values());
        model.addAttribute("statuses", ComplaintStatus.values());
        model.addAttribute("keyword", keyword);
        model.addAttribute("selectedCategory", category);
        model.addAttribute("selectedStatus", status);

        return "admin/dashboard";
    }

    @GetMapping("/complaints/{id}")
    public String complaintDetails(@PathVariable Long id, Model model) {
        Complaint complaint = complaintService.getById(id);
        model.addAttribute("complaint", complaint);
        model.addAttribute("statuses", ComplaintStatus.values());
        return "admin/complaint-details";
    }

    @PostMapping("/complaints/{id}/status")
    public String updateStatus(@PathVariable Long id,
                                @ModelAttribute StatusUpdateRequest statusUpdateRequest) {
        complaintService.updateStatus(id, statusUpdateRequest.getStatus());
        return "redirect:/admin/complaints/" + id + "?updated=true";
    }

    @PostMapping("/complaints/{id}/delete")
    public String deleteComplaint(@PathVariable Long id) {
        complaintService.deleteComplaint(id);
        return "redirect:/admin/dashboard?deleted=true";
    }
}
