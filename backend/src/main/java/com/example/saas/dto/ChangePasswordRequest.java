package com.example.saas.dto;

public record ChangePasswordRequest(
        String currentPassword,
        String newPassword
) {}