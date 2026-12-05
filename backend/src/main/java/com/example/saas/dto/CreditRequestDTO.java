package com.example.saas.dto;

import java.time.Instant;

public record CreditRequestDTO(
        Long id,
        Long userId,
        String fullName,
        String username,
        String email,
        Integer currentCredits,
        Integer amount,
        String status,
        Instant requestedAt
) {}