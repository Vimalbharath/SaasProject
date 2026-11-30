package com.example.saas.controller;

import com.example.saas.model.*;
import com.example.saas.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public/tournaments")
@CrossOrigin(origins = "*")
public class PublicTournamentController {

    private final TournamentRepository tournamentRepo;
    private final DivisionNodeRepository divisionRepo;
    private final TournamentEventRepository eventRepo;
    private final CompetitorRepository competitorRepo;
    private final MatchRepository matchRepo;

    public PublicTournamentController(
            TournamentRepository tournamentRepo,
            DivisionNodeRepository divisionRepo,
            TournamentEventRepository eventRepo,
            CompetitorRepository competitorRepo,
            MatchRepository matchRepo) {
        this.tournamentRepo = tournamentRepo;
        this.divisionRepo = divisionRepo;
        this.eventRepo = eventRepo;
        this.competitorRepo = competitorRepo;
        this.matchRepo = matchRepo;
    }

    // Optional: single public tournament details (helpful on page refresh)
    @GetMapping("/{tournamentId}")
    public ResponseEntity<Tournament> getPublicTournament(@PathVariable Long tournamentId) {
        Tournament tournament = requirePublicTournament(tournamentId);
        return ResponseEntity.ok(tournament);
    }

    // 1. Divisions
    @GetMapping("/{tournamentId}/divisions")
    public ResponseEntity<List<DivisionNode>> getPublicDivisions(@PathVariable Long tournamentId) {
        requirePublicTournament(tournamentId);
        return ResponseEntity.ok(divisionRepo.findByTournamentId(tournamentId));
    }

    // 2. Events / Games
    @GetMapping("/{tournamentId}/events")
    public ResponseEntity<List<TournamentEvent>> getPublicEvents(@PathVariable Long tournamentId) {
        requirePublicTournament(tournamentId);
        return ResponseEntity.ok(eventRepo.findByTournamentId(tournamentId));
    }

    // 3. Competitors / Teams & Players
    @GetMapping("/{tournamentId}/competitors")
    public ResponseEntity<List<Competitor>> getPublicCompetitors(@PathVariable Long tournamentId) {
        requirePublicTournament(tournamentId);
        return ResponseEntity.ok(competitorRepo.findByTournamentId(tournamentId));
    }

    // 4. Matches / Schedule
    @GetMapping("/{tournamentId}/matches")
    public ResponseEntity<List<Match>> getPublicMatches(@PathVariable Long tournamentId) {
        requirePublicTournament(tournamentId);
        return ResponseEntity.ok(matchRepo.findByTournamentId(tournamentId));
    }

    private Tournament requirePublicTournament(Long tournamentId) {
        Tournament tournament = tournamentRepo.findById(tournamentId)
                .orElseThrow(() -> new RuntimeException("Tournament not found"));
        if (!tournament.isPublic()) {
            throw new RuntimeException("Tournament is private");
        }
        return tournament;
    }
}