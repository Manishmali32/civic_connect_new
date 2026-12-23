package com.civicconnect.controller.api;

import com.civicconnect.dto.StatusUpdateRequest;
import com.civicconnect.dto.api.ApiDtos.AdminStatsDto;
import com.civicconnect.dto.api.ApiDtos.ComplaintDto;
import com.civicconnect.dto.api.ApiDtos.ComplaintMapPointDto;
import com.civicconnect.dto.api.ApiDtos.DepartmentAssignRequest;
import com.civicconnect.dto.api.ApiDtos.DepartmentDto;
import com.civicconnect.dto.api.ApiDtos.PageDto;
import com.civicconnect.entity.Complaint;
import com.civicconnect.entity.ComplaintCategory;
import com.civicconnect.entity.ComplaintStatus;
import com.civicconnect.repository.DepartmentRepository;
import com.civicconnect.service.AdminReportService;
import com.civicconnect.service.ComplaintService;
import com.civicconnect.service.ComplaintTrackingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Admin API (role ADMIN, enforced in SecurityConfig): dashboard numbers,
 * complaint search, map markers, status updates, department assignment and
 * deletion. Admins see the reporter's name and e-mail, exactly as before.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminApiController {

    private final ComplaintService complaintService;
    private final AdminReportService reportService;
    private final ComplaintTrackingService trackingService;
    private final DepartmentRepository departmentRepository;

    public AdminApiController(ComplaintService complaintService,
                              AdminReportService reportService,
                              ComplaintTrackingService trackingService,
                              DepartmentRepository departmentRepository) {
        this.complaintService = complaintService;
        this.reportService = reportService;
        this.trackingService = trackingService;
        this.departmentRepository = departmentRepository;
    }

    @GetMapping("/stats")
    public AdminStatsDto stats(@RequestParam(defaultValue = "30") int days) {
        return reportService.stats(days);
    }

    @GetMapping("/departments")
    public List<DepartmentDto> departments() {
        return departmentRepository.findAllByOrderByNameAsc().stream().map(DepartmentDto::from).toList();
    }

    @GetMapping("/complaints")
    public PageDto<ComplaintDto> complaints(@RequestParam(required = false) String keyword,
                                            @RequestParam(required = false) ComplaintCategory category,
                                            @RequestParam(required = false) ComplaintStatus status,
                                            @RequestParam(required = false) Long departmentId,
                                            @RequestParam(defaultValue = "0") int page,
                                            @RequestParam(defaultValue = "10") int size) {
        return reportService.search(keyword, category, status, departmentId, page, size);
    }

    @GetMapping("/complaints/map")
    public List<ComplaintMapPointDto> mapPoints(@RequestParam(required = false) ComplaintCategory category,
                                                @RequestParam(required = false) ComplaintStatus status,
                                                @RequestParam(required = false) Long departmentId) {
        return reportService.mapPoints(category, status, departmentId);
    }

    @GetMapping("/complaints/{id}")
    public ComplaintDto complaint(@PathVariable Long id) {
        return detail(complaintService.getById(id));
    }

    @PatchMapping("/complaints/{id}/status")
    public ComplaintDto updateStatus(@PathVariable Long id, @Valid @RequestBody StatusUpdateRequest request) {
        return detail(complaintService.updateStatus(id, request.getStatus()));
    }

    @PatchMapping("/complaints/{id}/department")
    public ComplaintDto assignDepartment(@PathVariable Long id, @RequestBody DepartmentAssignRequest request) {
        return detail(complaintService.assignDepartment(id, request.departmentId()));
    }

    @DeleteMapping("/complaints/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        complaintService.deleteComplaint(id);
    }

    private ComplaintDto detail(Complaint complaint) {
        return ComplaintDto.from(complaint, true).withHistory(trackingService.historyFor(complaint));
    }
}
