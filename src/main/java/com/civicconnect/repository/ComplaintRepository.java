
package com.civicconnect.repository;

import com.civicconnect.entity.Complaint;
import com.civicconnect.entity.ComplaintCategory;
import com.civicconnect.entity.ComplaintStatus;
import com.civicconnect.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    List<Complaint> findByReportedByOrderByCreatedAtDesc(User user);

    List<Complaint> findAllByOrderByCreatedAtDesc();

    long countByStatus(ComplaintStatus status);

    @Query("SELECT c FROM Complaint c WHERE " +
            "(:keyword = '' OR LOWER(c.title) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "OR LOWER(c.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "AND (:category IS NULL OR c.category = :category) " +
            "AND (:status IS NULL OR c.status = :status) " +
            "ORDER BY c.createdAt DESC")
    List<Complaint> searchAndFilter(
            @Param("keyword") String keyword,
            @Param("category") ComplaintCategory category,
            @Param("status") ComplaintStatus status
    );

    // ---------- Added for the REST API / React admin dashboard ----------

    /** Paged admin search; same keyword rules as searchAndFilter plus a department filter. */
    @Query("SELECT c FROM Complaint c LEFT JOIN c.department d WHERE " +
            "(:keyword = '' OR LOWER(c.title) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "OR LOWER(c.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "AND (:category IS NULL OR c.category = :category) " +
            "AND (:status IS NULL OR c.status = :status) " +
            "AND (:departmentId IS NULL OR d.id = :departmentId)")
    Page<Complaint> searchPaged(
            @Param("keyword") String keyword,
            @Param("category") ComplaintCategory category,
            @Param("status") ComplaintStatus status,
            @Param("departmentId") Long departmentId,
            Pageable pageable
    );

    /** Every complaint that has coordinates, for the admin map. */
    @Query("SELECT c FROM Complaint c LEFT JOIN c.department d WHERE " +
            "(:category IS NULL OR c.category = :category) " +
            "AND (:status IS NULL OR c.status = :status) " +
            "AND (:departmentId IS NULL OR d.id = :departmentId) " +
            "AND c.latitude IS NOT NULL AND c.longitude IS NOT NULL " +
            "ORDER BY c.createdAt DESC")
    List<Complaint> findForMap(
            @Param("category") ComplaintCategory category,
            @Param("status") ComplaintStatus status,
            @Param("departmentId") Long departmentId
    );

    @Query("SELECT c.category, COUNT(c) FROM Complaint c GROUP BY c.category")
    List<Object[]> countGroupedByCategory();

    /** Department name is null for complaints that have not been assigned yet. */
    @Query("SELECT d.name, COUNT(c) FROM Complaint c LEFT JOIN c.department d GROUP BY d.name")
    List<Object[]> countGroupedByDepartment();

    @Query("SELECT c.createdAt FROM Complaint c WHERE c.createdAt >= :since")
    List<LocalDateTime> findCreatedAtSince(@Param("since") LocalDateTime since);
}
