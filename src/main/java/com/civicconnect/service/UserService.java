package com.civicconnect.service;

import com.civicconnect.dto.ProfileUpdateRequest;
import com.civicconnect.dto.RegisterRequest;
import com.civicconnect.entity.User;

public interface UserService {

    User registerCitizen(RegisterRequest request);

    User getByEmail(String email);

    User getById(Long id);

    User updateProfile(Long userId, ProfileUpdateRequest request);
}
