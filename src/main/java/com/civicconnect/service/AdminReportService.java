package com.civicconnect.service;

import com.civicconnect.dto.api.ApiDtos.AdminStatsDto;
import com.civicconnect.dto.api.ApiDtos.ComplaintDto;
import com.civicconnect.dto.api.ApiDtos.ComplaintMapPointDto;
import com.civicconnect.dto.api.ApiDtos.DayCount;
import com.civicconnect.dto.api.ApiDtos.LabelCount;
import com.civicconnect.dto.api.ApiDtos.PageDto;
import com.civicconnect.entity.ComplaintCategory;
import com.civicconnect.entity.ComplaintStatus;
import com.civicconnect.entity.Department;
import com.civicconnect.repository.ComplaintRepository;
import com.civicconnect.repository.DepartmentRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Read-only queries behind the admin dashboard: totals, chart data,
 * the paged complaint table and the map markers.
 */
@Service
public class AdminReportService {

    public static final String UNASSIGNED = "Unassigned";

    private final ComplaintRepository complaintRepository;
    private final DepartmentRepository departmentRepository;

    public AdminReportService(ComplaintRepository complaintRepository,
                              DepartmentRepository departmentRepository) {
        this.complaintRepository = complaintRepository;
        this.departmentRepository = departmentRepository;
    }

    @Transactional(readOnly = true)
    public AdminStatsDto stats(int days) {
        int span = Math.max(7, Math.min(days, 365));

        long total = complaintRepository.count();
        long pending = complaintRepository.countByStatus(ComplaintStatus.SUBMITTED);
        long inProgress = complaintRepository.countByStatus(ComplaintStatus.IN_PROGRESS);
        long resolved = complaintRepository.countByStatus(ComplaintStatus.RESOLVED);

        // Complaints per day for the last `span` days (days with none are included as 0).
        LocalDate today = LocalDate.now();
        LocalDate first = today.minusDays(span - 1L);
        Map<LocalDate, Long> perDay = new LinkedHashMap<>();
        for (int i = 0; i < span; i++) {
            perDay.put(first.plusDays(i), 0L);
        }
        for (LocalDateTime created : complaintRepository.findCreatedAtSince(first.atStartOfDay())) {
            perDay.computeIfPresent(created.toLocalDate(), (d, n) -> n + 1);
        }
        List<DayCount> overTime = perDay.entrySet().stream()
                .map(e -> new DayCount(e.getKey().toString(), e.getValue()))
                .toList();

        // Category counts (every category listed, even when zero).
        Map<ComplaintCategory, Long> catCounts = new HashMap<>();
        for (Object[] row : complaintRepository.countGroupedByCategory()) {
            catCounts.put((ComplaintCategory) row[0], (Long) row[1]);
        }
        List<LabelCount> byCategory = java.util.Arrays.stream(ComplaintCategory.values())
                .map(c -> new LabelCount(c.name(), c.getDisplayName(), catCounts.getOrDefault(c, 0L)))
                .toList();

        // Department counts (every department listed, plus "Unassigned").
        Map<String, Long> deptCounts = new HashMap<>();
        for (Object[] row : complaintRepository.countGroupedByDepartment()) {
            String name = row[0] == null ? UNASSIGNED : (String) row[0];
            deptCounts.merge(name, (Long) row[1], Long::sum);
        }
        java.util.List<LabelCount> byDepartment = new java.util.ArrayList<>();
        for (Department d : departmentRepository.findAllByOrderByNameAsc()) {
            byDepartment.add(new LabelCount(String.valueOf(d.getId()), d.getName(), deptCounts.getOrDefault(d.getName(), 0L)));
        }
        byDepartment.add(new LabelCount("unassigned", UNASSIGNED, deptCounts.getOrDefault(UNASSIGNED, 0L)));

        return new AdminStatsDto(total, pending, inProgress, resolved, overTime, byCategory, byDepartment);
    }

    @Transactional(readOnly = true)
    public PageDto<ComplaintDto> search(String keyword, ComplaintCategory category, ComplaintStatus status,
                                        Long departmentId, int page, int size) {
        String cleanKeyword = keyword == null ? "" : keyword.trim();
        int safePage = Math.max(page, 0);
        int safeSize = Math.max(1, Math.min(size, 100));
        var pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        return PageDto.from(
                complaintRepository.searchPaged(cleanKeyword, category, status, departmentId, pageable),
                c -> ComplaintDto.from(c, true));
    }

    @Transactional(readOnly = true)
    public List<ComplaintMapPointDto> mapPoints(ComplaintCategory category, ComplaintStatus status, Long departmentId) {
        return complaintRepository.findForMap(category, status, departmentId)
                .stream().map(ComplaintMapPointDto::from).toList();
    }
}
