package com.example.saas.dto;

import java.time.Instant;
import java.util.List;

public record UserProfileDTO(
        Long id,
        String fullName,
        String username,
        String email,
        String avatarUrl,
        Instant joinedAt,
        String role,
        boolean freeCreditsClaimed,
        Integer credits,
        Long tenantId,
        String tenantName,
        List<MatchHistoryItemDTO> matchHistory
) {
    public record MatchHistoryItemDTO(
            Long matchId,
            String tournamentTitle,
            String gameTitle,
            String userTeamName,
            String opponentName,
            String scoreSummary,
            String result,
            Instant playedAt
    ) {}
}