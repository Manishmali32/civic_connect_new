package com.civicconnect.dto.api;

import com.civicconnect.entity.Complaint;
import com.civicconnect.entity.ComplaintCategory;
import com.civicconnect.entity.ComplaintStatus;
import com.civicconnect.entity.Department;
import com.civicconnect.entity.Notification;
import com.civicconnect.entity.RoleName;
import com.civicconnect.entity.User;
import org.springframework.data.domain.Page;

import java.time.LocalDateTime;
import java.util.List;
import java.util.function.Function;

/**
 * Response/request shapes of the REST API. Entities are never serialised
 * directly: User holds the BCrypt password hash and must not leave the server.
 */
public final class ApiDtos {

    private ApiDtos() {
    }

    // ------------------------------------------------------------------ users

    /** Safe view of a user. Never contains the password. */
    public record UserDto(Long id, String fullName, String email, String phoneNumber,
                          String address, String role, LocalDateTime createdAt) {
        public static UserDto from(User u) {
            boolean admin = u.getRoles().stream().anyMatch(r -> r.getName() == RoleName.ROLE_ADMIN);
            return new UserDto(u.getId(), u.getFullName(), u.getEmail(), u.getPhoneNumber(),
                    u.getAddress(), admin ? "ADMIN" : "CITIZEN", u.getCreatedAt());
        }
    }

    /** What an admin may see about the citizen who filed a complaint (name + email, as before). */
    public record ReporterDto(String fullName, String email) {
    }

    // ------------------------------------------------------------ departments

    public record DepartmentDto(Long id, String name, String description) {
        public static DepartmentDto from(Department d) {
            return d == null ? null : new DepartmentDto(d.getId(), d.getName(), d.getDescription());
        }
    }

    /** departmentId == null clears the assignment. */
    public record DepartmentAssignRequest(Long departmentId) {
    }

    // ------------------------------------------------------------- complaints

    public record StatusHistoryDto(String status, String statusLabel, LocalDateTime changedAt) {
    }

    public record ComplaintDto(Long id, String title, String description,
                               String category, String categoryLabel,
                               String status, String statusLabel,
                               String imageUrl, Double latitude, Double longitude, String locationAddress,
                               DepartmentDto department, ReporterDto reporter,
                               LocalDateTime createdAt, LocalDateTime updatedAt,
                               List<StatusHistoryDto> history) {

        /** includeReporter must be true only for admin responses. */
        public static ComplaintDto from(Complaint c, boolean includeReporter) {
            ComplaintCategory cat = c.getCategory();
            ComplaintStatus st = c.getStatus();
            ReporterDto reporter = null;
            if (includeReporter && c.getReportedBy() != null) {
                reporter = new ReporterDto(c.getReportedBy().getFullName(), c.getReportedBy().getEmail());
            }
            return new ComplaintDto(c.getId(), c.getTitle(), c.getDescription(),
                    cat.name(), cat.getDisplayName(), st.name(), st.getDisplayName(),
                    c.getImagePath(), c.getLatitude(), c.getLongitude(), c.getLocationAddress(),
                    DepartmentDto.from(c.getDepartment()), reporter,
                    c.getCreatedAt(), c.getUpdatedAt(), null);
        }

        public ComplaintDto withHistory(List<StatusHistoryDto> h) {
            return new ComplaintDto(id, title, description, category, categoryLabel, status, statusLabel,
                    imageUrl, latitude, longitude, locationAddress, department, reporter,
                    createdAt, updatedAt, h);
        }
    }

    /** Lightweight marker for the admin map. */
    public record ComplaintMapPointDto(Long id, String title, String category, String categoryLabel,
                                       String status, String statusLabel, Double latitude, Double longitude,
                                       String locationAddress, String departmentName) {
        public static ComplaintMapPointDto from(Complaint c) {
            return new ComplaintMapPointDto(c.getId(), c.getTitle(), c.getCategory().name(),
                    c.getCategory().getDisplayName(), c.getStatus().name(), c.getStatus().getDisplayName(),
                    c.getLatitude(), c.getLongitude(), c.getLocationAddress(),
                    c.getDepartment() == null ? null : c.getDepartment().getName());
        }
    }

    // ----------------------------------------------------------- notifications

    public record NotificationDto(Long id, Long complaintId, String message, boolean seen, LocalDateTime createdAt) {
        public static NotificationDto from(Notification n) {
            return new NotificationDto(n.getId(), n.getComplaintId(), n.getMessage(), n.isSeen(), n.getCreatedAt());
        }
    }

    public record CountDto(long count) {
    }

    // ------------------------------------------------------------------ stats

    public record CitizenStatsDto(long total, long pending, long inProgress, long resolved) {
    }

    public record LabelCount(String key, String label, long count) {
    }

    public record DayCount(String date, long count) {
    }

    public record AdminStatsDto(long total, long pending, long inProgress, long resolved,
                                List<DayCount> overTime, List<LabelCount> byCategory,
                                List<LabelCount> byDepartment) {
    }

    // ----------------------------------------------------------------- paging

    public record PageDto<T>(List<T> content, int page, int size, long totalElements, int totalPages) {
        public static <E, T> PageDto<T> from(Page<E> page, Function<E, T> mapper) {
            return new PageDto<>(page.getContent().stream().map(mapper).toList(),
                    page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages());
        }
    }
}
