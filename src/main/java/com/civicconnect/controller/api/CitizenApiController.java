package com.civicconnect.controller.api;

import com.civicconnect.dto.ComplaintRequest;
import com.civicconnect.dto.ProfileUpdateRequest;
import com.civicconnect.dto.api.ApiDtos.CitizenStatsDto;
import com.civicconnect.dto.api.ApiDtos.ComplaintDto;
import com.civicconnect.dto.api.ApiDtos.CountDto;
import com.civicconnect.dto.api.ApiDtos.NotificationDto;
import com.civicconnect.dto.api.ApiDtos.UserDto;
import com.civicconnect.entity.Complaint;
import com.civicconnect.entity.ComplaintStatus;
import com.civicconnect.entity.User;
import com.civicconnect.exception.ResourceNotFoundException;
import com.civicconnect.security.UserPrincipal;
import com.civicconnect.service.ComplaintService;
import com.civicconnect.service.ComplaintTrackingService;
import com.civicconnect.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Citizen API (role CITIZEN, enforced in SecurityConfig). A citizen only ever
 * sees their own complaints and notifications.
 */
@RestController
@RequestMapping("/api/citizen")
public class CitizenApiController {

    private final ComplaintService complaintService;
    private final UserService userService;
    private final ComplaintTrackingService trackingService;

    public CitizenApiController(ComplaintService complaintService,
                                UserService userService,
                                ComplaintTrackingService trackingService) {
        this.complaintService = complaintService;
        this.userService = userService;
        this.trackingService = trackingService;
    }

    @GetMapping("/stats")
    public CitizenStatsDto stats(@AuthenticationPrincipal UserPrincipal principal) {
        List<Complaint> complaints = complaintService.getComplaintsForUser(userService.getById(principal.getId()));
        long pending = complaints.stream().filter(c -> c.getStatus() == ComplaintStatus.SUBMITTED).count();
        long inProgress = complaints.stream().filter(c -> c.getStatus() == ComplaintStatus.IN_PROGRESS).count();
        long resolved = complaints.stream().filter(c -> c.getStatus() == ComplaintStatus.RESOLVED).count();
        return new CitizenStatsDto(complaints.size(), pending, inProgress, resolved);
    }

    @GetMapping("/complaints")
    public List<ComplaintDto> myComplaints(@AuthenticationPrincipal UserPrincipal principal) {
        User user = userService.getById(principal.getId());
        return complaintService.getComplaintsForUser(user).stream()
                .map(c -> ComplaintDto.from(c, false))
                .toList();
    }

    @GetMapping("/complaints/{id}")
    public ComplaintDto myComplaint(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        Complaint complaint = ownedComplaint(id, principal);
        return ComplaintDto.from(complaint, false).withHistory(trackingService.historyFor(complaint));
    }

    /**
     * multipart/form-data with the same fields and the same validation as the
     * original Thymeleaf form (title, description, category, image, latitude,
     * longitude, locationAddress).
     */
    @PostMapping(value = "/complaints", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ComplaintDto submit(@Valid @ModelAttribute ComplaintRequest request,
                               @AuthenticationPrincipal UserPrincipal principal) {
        User user = userService.getById(principal.getId());
        Complaint saved = complaintService.submitComplaint(request, user);
        return ComplaintDto.from(saved, false).withHistory(trackingService.historyFor(saved));
    }

    @PutMapping("/profile")
    public UserDto updateProfile(@Valid @RequestBody ProfileUpdateRequest request,
                                 @AuthenticationPrincipal UserPrincipal principal) {
        return UserDto.from(userService.updateProfile(principal.getId(), request));
    }

    // ----------------------------------------------------------- notifications

    @GetMapping("/notifications")
    public List<NotificationDto> notifications(@AuthenticationPrincipal UserPrincipal principal) {
        return trackingService.notificationsFor(principal.getId());
    }

    @GetMapping("/notifications/unread-count")
    public CountDto unreadCount(@AuthenticationPrincipal UserPrincipal principal) {
        return new CountDto(trackingService.unreadCount(principal.getId()));
    }

    @PostMapping("/notifications/{id}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markRead(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        trackingService.markRead(principal.getId(), id);
    }

    @PostMapping("/notifications/read-all")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markAllRead(@AuthenticationPrincipal UserPrincipal principal) {
        trackingService.markAllRead(principal.getId());
    }

    /** Someone else's complaint is reported as "not found" so ids cannot be probed. */
    private Complaint ownedComplaint(Long id, UserPrincipal principal) {
        Complaint complaint = complaintService.getById(id);
        if (!complaint.getReportedBy().getId().equals(principal.getId())) {
            throw new ResourceNotFoundException("Complaint not found with id: " + id);
        }
        return complaint;
    }
}
