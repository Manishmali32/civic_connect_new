package com.civicconnect.controller;

import com.civicconnect.entity.ComplaintStatus;
import com.civicconnect.service.ComplaintService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Public marketing pages: landing page, about, features, contact.
 */
@Controller
public class HomeController {

    private final ComplaintService complaintService;

    public HomeController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @GetMapping("/")
    public String landing(Model model) {
        model.addAttribute("totalComplaints", complaintService.countAll());
        model.addAttribute("resolvedComplaints", complaintService.countByStatus(ComplaintStatus.RESOLVED));
        model.addAttribute("inProgressComplaints", complaintService.countByStatus(ComplaintStatus.IN_PROGRESS));
        return "index";
    }

    @GetMapping("/about")
    public String about() {
        return "about";
    }

    @GetMapping("/features")
    public String features() {
        return "features";
    }

    @GetMapping("/contact")
    public String contact() {
        return "contact";
    }

    @GetMapping("/access-denied")
    public String accessDenied() {
        return "error/access-denied";
    }
}
