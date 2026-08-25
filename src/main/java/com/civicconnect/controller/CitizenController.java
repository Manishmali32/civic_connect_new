package com.civicconnect.controller;

import com.civicconnect.dto.ComplaintRequest;
import com.civicconnect.dto.ProfileUpdateRequest;
import com.civicconnect.entity.Complaint;
import com.civicconnect.entity.ComplaintCategory;
import com.civicconnect.entity.User;
import com.civicconnect.security.UserPrincipal;
import com.civicconnect.service.ComplaintService;
import com.civicconnect.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Citizen facing dashboard: submitting complaints, tracking their own
 * complaints, and editing their profile.
 */
@Controller
@RequestMapping("/citizen")
public class CitizenController {

    private final ComplaintService complaintService;
    private final UserService userService;

    public CitizenController(ComplaintService complaintService, UserService userService) {
        this.complaintService = complaintService;
        this.userService = userService;
    }

    @GetMapping("/dashboard")
    public String dashboard(@AuthenticationPrincipal UserPrincipal principal, Model model) {
        User user = userService.getById(principal.getId());
        List<Complaint> complaints = complaintService.getComplaintsForUser(user);

        long submitted = complaints.stream().filter(c -> c.getStatus().name().equals("SUBMITTED")).count();
        long inProgress = complaints.stream().filter(c -> c.getStatus().name().equals("IN_PROGRESS")).count();
        long resolved = complaints.stream().filter(c -> c.getStatus().name().equals("RESOLVED")).count();

        model.addAttribute("complaints", complaints);
        model.addAttribute("totalCount", complaints.size());
        model.addAttribute("submittedCount", submitted);
        model.addAttribute("inProgressCount", inProgress);
        model.addAttribute("resolvedCount", resolved);
        model.addAttribute("user", user);
        return "citizen/dashboard";
    }

    @GetMapping("/complaints/new")
    public String newComplaintForm(@AuthenticationPrincipal UserPrincipal principal, Model model) {
        if (!model.containsAttribute("complaintRequest")) {
            model.addAttribute("complaintRequest", new ComplaintRequest());
        }
        model.addAttribute("categories", ComplaintCategory.values());
        model.addAttribute("user", userService.getById(principal.getId()));
        return "citizen/complaint-form";
    }

    @PostMapping("/complaints")
    public String submitComplaint(@Valid @ModelAttribute("complaintRequest") ComplaintRequest complaintRequest,
                                   BindingResult bindingResult,
                                   @AuthenticationPrincipal UserPrincipal principal,
                                   Model model) {
        if (bindingResult.hasErrors()) {
            model.addAttribute("categories", ComplaintCategory.values());
            model.addAttribute("user", userService.getById(principal.getId()));
            return "citizen/complaint-form";
        }

        User user = userService.getById(principal.getId());
        Complaint complaint = complaintService.submitComplaint(complaintRequest, user);
        return "redirect:/citizen/complaints/" + complaint.getId() + "?submitted=true";
    }

    @GetMapping("/complaints/{id}")
    public String complaintDetails(@PathVariable Long id,
                                    @AuthenticationPrincipal UserPrincipal principal,
                                    Model model) {
        Complaint complaint = complaintService.getById(id);

        // Citizens may only view their own complaints
        if (!complaint.getReportedBy().getId().equals(principal.getId())) {
            return "redirect:/access-denied";
        }

        model.addAttribute("complaint", complaint);
        model.addAttribute("user", userService.getById(principal.getId()));
        return "citizen/complaint-details";
    }

    @GetMapping("/profile")
    public String profile(@AuthenticationPrincipal UserPrincipal principal, Model model) {
        User user = userService.getById(principal.getId());
        ProfileUpdateRequest form = new ProfileUpdateRequest();
        form.setFullName(user.getFullName());
        form.setPhoneNumber(user.getPhoneNumber());
        form.setAddress(user.getAddress());

        model.addAttribute("profileUpdateRequest", form);
        model.addAttribute("user", user);
        return "citizen/profile";
    }

    @PostMapping("/profile")
    public String updateProfile(@Valid @ModelAttribute("profileUpdateRequest") ProfileUpdateRequest request,
                                 BindingResult bindingResult,
                                 @AuthenticationPrincipal UserPrincipal principal,
                                 Model model) {
        User user = userService.getById(principal.getId());

        if (bindingResult.hasErrors()) {
            model.addAttribute("user", user);
            return "citizen/profile";
        }

        User updated = userService.updateProfile(principal.getId(), request);
        model.addAttribute("user", updated);
        model.addAttribute("profileUpdateRequest", request);
        model.addAttribute("successMessage", "Profile updated successfully.");
        return "citizen/profile";
    }
}
