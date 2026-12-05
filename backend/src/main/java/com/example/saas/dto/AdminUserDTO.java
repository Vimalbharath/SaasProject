package com.example.saas.dto;

import java.time.Instant;

public record AdminUserDTO(
        Long id,
        String fullName,
        String username,
        String email,
        String avatarUrl,
        Instant joinedAt,
        String role,
        Integer credits,
        Long tenantId,
        String tenantName,
        String tenantStatus
) {}