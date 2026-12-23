package com.civicconnect.controller.api;

import com.civicconnect.dto.RegisterRequest;
import com.civicconnect.dto.api.ApiDtos.UserDto;
import com.civicconnect.security.UserPrincipal;
import com.civicconnect.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Registration and "who am I". Login (POST /api/auth/login, form encoded) and
 * logout (POST /api/auth/logout) are handled by Spring Security's own filters
 * in SecurityConfig so the existing session behaviour is unchanged.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthApiController {

    private final UserService userService;

    public AuthApiController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public UserDto me(@AuthenticationPrincipal UserPrincipal principal) {
        return UserDto.from(userService.getById(principal.getId()));
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserDto register(@Valid @RequestBody RegisterRequest request) {
        return UserDto.from(userService.registerCitizen(request));
    }
}
