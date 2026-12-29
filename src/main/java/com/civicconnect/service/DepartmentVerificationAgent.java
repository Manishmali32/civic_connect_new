
package com.civicconnect.service;

import com.civicconnect.entity.Department;
import com.civicconnect.repository.DepartmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DepartmentVerificationAgent {

    private final DepartmentRepository departmentRepository;

    public DepartmentVerificationAgent(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    public String getAvailableDepartments() {
        return departmentRepository.findAllByOrderByNameAsc()
                .stream()
                .map(d -> d.getName() + " - " + d.getDescription())
                .collect(Collectors.joining("\n"));
    }

    public String verifyDepartment(String aiDepartment) {

        List<Department> departments =
                departmentRepository.findAllByOrderByNameAsc();

        return departments.stream()
                .filter(d -> d.getName().equalsIgnoreCase(aiDepartment.trim()))
                .map(Department::getName)
                .findFirst()
                .orElseGet(() -> departments.stream()
                        .filter(d -> d.getName().equalsIgnoreCase("General Administration"))
                        .map(Department::getName)
                        .findFirst()
                        .orElseThrow(() -> new IllegalStateException(
                                "No valid department found in database")));
    }
}
