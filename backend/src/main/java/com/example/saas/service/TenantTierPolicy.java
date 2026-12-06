package com.example.saas.service;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class TenantTierPolicy {

    public static final List<String> TIER_ORDER = List.of("BASIC", "INTERMEDIATE", "ADVANCED");

    public record TierSpec(
            String tier,
            int tierCredits,
            int maxTournaments,
            int maxGames,
            int maxMatches
    ) {}

    public TierSpec specForTier(String rawTier) {
        String normalized = (rawTier == null || rawTier.isBlank())
                ? "BASIC"
                : rawTier.trim().toUpperCase();

        return switch (normalized) {
            case "INTERMEDIATE" -> new TierSpec("INTERMEDIATE", 300, 3, 5, 50);
            case "ADVANCED", "PRO" -> new TierSpec("ADVANCED", 500, 5, 10, 100);
            default -> new TierSpec("BASIC", 100, 1, 1, 25);
        };
    }

    public int upgradeCost(String currentRawTier, String targetRawTier) {
        TierSpec current = specForTier(currentRawTier);
        TierSpec target = specForTier(targetRawTier);
        return Math.max(0, target.tierCredits() - current.tierCredits());
    }
}