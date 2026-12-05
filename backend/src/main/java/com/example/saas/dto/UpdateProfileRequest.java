package com.example.saas.dto;

public record UpdateProfileRequest(
        String fullName,
        String username,
        String email,
        String avatarUrl
) {}