package com.example.saas.model;

public class TournamentEnums {
    public enum CompetitorScope {
        TOURNAMENT_LEVEL, // e.g., IPL teams or school Red/Blue/Green houses
        EVENT_LEVEL       // e.g., HTC per-game teams or class/section entries
    }

    public enum StandingsMode {
        PER_EVENT,        // Standings per game/tournament
        TOURNAMENT_ROLLUP // Points roll up to divisions/houses/teams across events
    }

    public enum ParticipationType {
        TEAM,
        SOLO
    }

    public enum GenderCategory {
        OPEN,
        MALE,
        FEMALE,
        MIXED
    }
}