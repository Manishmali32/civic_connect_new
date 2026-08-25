package com.civicconnect.service.impl;

import com.civicconnect.dto.ProfileUpdateRequest;
import com.civicconnect.dto.RegisterRequest;
import com.civicconnect.entity.Role;
import com.civicconnect.entity.RoleName;
import com.civicconnect.entity.User;
import com.civicconnect.exception.DuplicateEmailException;
import com.civicconnect.exception.ResourceNotFoundException;
import com.civicconnect.repository.RoleRepository;
import com.civicconnect.repository.UserRepository;
import com.civicconnect.service.UserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserRepository userRepository,
                            RoleRepository roleRepository,
                            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public User registerCitizen(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateEmailException("An account with this email already exists.");
        }

        Role citizenRole = roleRepository.findByName(RoleName.ROLE_CITIZEN)
                .orElseThrow(() -> new ResourceNotFoundException("Citizen role not found"));

        User user = new User();
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhoneNumber(request.getPhoneNumber());
        user.setAddress(request.getAddress());
        user.setEnabled(true);

        Set<Role> roles = new HashSet<>();
        roles.add(citizenRole);
        user.setRoles(roles);

        return userRepository.save(user);
    }

    @Override
    public User getByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    @Override
    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    @Override
    @Transactional
    public User updateProfile(Long userId, ProfileUpdateRequest request) {
        User user = getById(userId);
        user.setFullName(request.getFullName());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setAddress(request.getAddress());
        return userRepository.save(user);
    }
}
