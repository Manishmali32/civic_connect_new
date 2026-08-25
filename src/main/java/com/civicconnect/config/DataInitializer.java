package com.civicconnect.config;

import com.civicconnect.entity.Role;
import com.civicconnect.entity.RoleName;
import com.civicconnect.entity.User;
import com.civicconnect.repository.RoleRepository;
import com.civicconnect.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.HashSet;
import java.util.Set;

/**
 * Seeds the database with the two required roles and a default
 * administrator account on first application startup.
 */
@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(RoleRepository roleRepository,
                                       UserRepository userRepository,
                                       PasswordEncoder passwordEncoder) {
        return args -> {
            Role citizenRole = roleRepository.findByName(RoleName.ROLE_CITIZEN)
                    .orElseGet(() -> roleRepository.save(new Role(RoleName.ROLE_CITIZEN)));

            Role adminRole = roleRepository.findByName(RoleName.ROLE_ADMIN)
                    .orElseGet(() -> roleRepository.save(new Role(RoleName.ROLE_ADMIN)));

            if (!userRepository.existsByEmail("admin@civicconnect.com")) {
                User admin = new User();
                admin.setFullName("System Administrator");
                admin.setEmail("admin@civicconnect.com");
                admin.setPassword(passwordEncoder.encode("Admin@123"));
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
        };
    }
}
