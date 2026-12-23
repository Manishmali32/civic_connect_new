package com.civicconnect.config;

import com.civicconnect.entity.Department;
import com.civicconnect.entity.Role;
import com.civicconnect.entity.RoleName;
import com.civicconnect.entity.User;
import com.civicconnect.repository.DepartmentRepository;
import com.civicconnect.repository.RoleRepository;
import com.civicconnect.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Seeds the database on startup (idempotent): the two roles, a default
 * administrator account and the default municipal departments.
 *
 * The admin e-mail/password default to the original values but can (and in
 * production should) be overridden with ADMIN_EMAIL / ADMIN_PASSWORD.
 */
@Configuration
public class DataInitializer {

    private static final List<Department> DEFAULT_DEPARTMENTS = List.of(
            new Department("Roads Department", "Potholes, road damage and pavements"),
            new Department("Drainage and Sanitation", "Drains, sewers and blocked waterways"),
            new Department("Waste Management", "Garbage collection and disposal"),
            new Department("Water Supply", "Pipelines, leakage and supply issues"),
            new Department("Electrical and Street Lighting", "Street lights and electrical hazards"),
            new Department("Traffic Management", "Traffic signals, signs and congestion"),
            new Department("General Administration", "Anything that fits no other department")
    );

    @Bean
    public CommandLineRunner initData(RoleRepository roleRepository,
                                       UserRepository userRepository,
                                       DepartmentRepository departmentRepository,
                                       PasswordEncoder passwordEncoder,
                                       @Value("${app.admin.email:admin@civicconnect.com}") String adminEmail,
                                       @Value("${app.admin.password:Admin@123}") String adminPassword) {
        return args -> {
            Role citizenRole = roleRepository.findByName(RoleName.ROLE_CITIZEN)
                    .orElseGet(() -> roleRepository.save(new Role(RoleName.ROLE_CITIZEN)));

            Role adminRole = roleRepository.findByName(RoleName.ROLE_ADMIN)
                    .orElseGet(() -> roleRepository.save(new Role(RoleName.ROLE_ADMIN)));

            if (!userRepository.existsByEmail(adminEmail)) {
                User admin = new User();
                admin.setFullName("System Administrator");
                admin.setEmail(adminEmail);
                admin.setPassword(passwordEncoder.encode(adminPassword));
                admin.setPhoneNumber("9999999999");
                admin.setAddress("CivicConnect Head Office");
                admin.setEnabled(true);
                Set<Role> roles = new HashSet<>();
                roles.add(adminRole);
                admin.setRoles(roles);
                userRepository.save(admin);
            }

            // Ensure citizenRole reference is used (keeps role table populated even if unused elsewhere yet)
            if (citizenRole.getId() == null) {
                roleRepository.save(citizenRole);
            }

            for (Department department : DEFAULT_DEPARTMENTS) {
                if (!departmentRepository.existsByName(department.getName())) {
                    departmentRepository.save(new Department(department.getName(), department.getDescription()));
                }
            }
        };
    }
}
