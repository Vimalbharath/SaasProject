package com.example.saas.controller;

import com.example.saas.model.*;
import com.example.saas.model.TournamentEnums.*;
import com.example.saas.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/tournaments")
@CrossOrigin(origins = "*")
public class TournamentController {

    private final TenantRepository tenantRepo;
    private final TournamentRepository tournamentRepo;
    private final DivisionNodeRepository divisionRepo;
    private final TournamentEventRepository eventRepo;
    private final CompetitorRepository competitorRepo;
    private final MatchRepository matchRepo;

    public TournamentController(
            TenantRepository tenantRepo,
            TournamentRepository tournamentRepo,
            DivisionNodeRepository divisionRepo,
            TournamentEventRepository eventRepo,
            CompetitorRepository competitorRepo,
            MatchRepository matchRepo) {
        this.tenantRepo = tenantRepo;
        this.tournamentRepo = tournamentRepo;
        this.divisionRepo = divisionRepo;
        this.eventRepo = eventRepo;
        this.competitorRepo = competitorRepo;
        this.matchRepo = matchRepo;
    }

    // 1. List & Create Tournaments for Tenant
    @GetMapping
    public List<Tournament> getTournaments(@RequestHeader("X-Tenant-ID") Long tenantId) {
        return tournamentRepo.findByTenantId(tenantId);
    }

    @PostMapping
    public ResponseEntity<?> createTournament(
            @RequestHeader("X-Tenant-ID") Long tenantId,
            @RequestBody CreateTournamentDTO dto) {
        Tenant tenant = tenantRepo.findById(tenantId)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));

        Tournament t = new Tournament();
        t.setTitle(dto.title);
        t.setTenant(tenant);
        t.setPublic(dto.isPublic);
        if (dto.competitorScope != null) t.setCompetitorScope(dto.competitorScope);
        if (dto.standingsMode != null) t.setStandingsMode(dto.standingsMode);
        if (dto.maleLabel != null && !dto.maleLabel.isBlank()) t.setMaleLabel(dto.maleLabel.trim());
        if (dto.femaleLabel != null && !dto.femaleLabel.isBlank()) t.setFemaleLabel(dto.femaleLabel.trim());

        return ResponseEntity.ok(tournamentRepo.save(t));
    }

    // 2. Divisions (e.g., 6th Std -> Section A/B/C)
    @GetMapping("/{tournamentId}/divisions")
    public List<DivisionNode> getDivisions(
            @RequestHeader("X-Tenant-ID") Long tenantId,
            @PathVariable Long tournamentId) {
        requireTournament(tournamentId, tenantId);
        return divisionRepo.findByTournamentId(tournamentId);
    }

    @PostMapping("/{tournamentId}/divisions")
    public ResponseEntity<?> createDivision(
            @RequestHeader("X-Tenant-ID") Long tenantId,
            @PathVariable Long tournamentId,
            @RequestBody CreateDivisionDTO dto) {
        Tournament tournament = requireTournament(tournamentId, tenantId);

        DivisionNode node = new DivisionNode();
        node.setName(dto.name);
        node.setTournament(tournament);

        if (dto.parentId != null) {
            DivisionNode parent = divisionRepo.findById(dto.parentId)
                    .orElseThrow(() -> new RuntimeException("Parent division not found"));
            node.setParent(parent);
        }

        return ResponseEntity.ok(divisionRepo.save(node));
    }

    // 3. Events / Custom Games (supports cloning across child sections)
    @GetMapping("/{tournamentId}/events")
    public List<TournamentEvent> getEvents(
            @RequestHeader("X-Tenant-ID") Long tenantId,
            @PathVariable Long tournamentId) {
        requireTournament(tournamentId, tenantId);
        return eventRepo.findByTournamentId(tournamentId);
    }

    @PostMapping("/{tournamentId}/events")
    @Transactional
    public ResponseEntity<?> createEvent(
            @RequestHeader("X-Tenant-ID") Long tenantId,
            @PathVariable Long tournamentId,
            @RequestBody CreateEventDTO dto) {
        Tournament tournament = requireTournament(tournamentId, tenantId);

        DivisionNode targetDivision = null;
        if (dto.divisionId != null) {
            targetDivision = divisionRepo.findById(dto.divisionId)
                    .orElseThrow(() -> new RuntimeException("Division not found"));
        }

        List<DivisionNode> targets = new ArrayList<>();
        if (Boolean.TRUE.equals(dto.cloneToDirectChildren) && targetDivision != null) {
            List<DivisionNode> allNodes = divisionRepo.findByTournamentId(tournamentId);
            for (DivisionNode candidate : allNodes) {
                if (candidate.getParent() != null && candidate.getParent().getId().equals(targetDivision.getId())) {
                    targets.add(candidate);
                }
            }
        }

        if (targets.isEmpty()) {
            targets.add(targetDivision);
        }

        List<TournamentEvent> created = new ArrayList<>();
        for (DivisionNode div : targets) {
            TournamentEvent ev = new TournamentEvent();
            ev.setTitle(div != null && Boolean.TRUE.equals(dto.cloneToDirectChildren)
                    ? dto.title + " (" + div.getName() + ")"
                    : dto.title);
            ev.setParticipationType(dto.participationType != null ? dto.participationType : ParticipationType.TEAM);
            ev.setGenderCategory(dto.genderCategory != null ? dto.genderCategory : GenderCategory.OPEN);
            ev.setSquadSize(dto.squadSize > 0 ? dto.squadSize : (ev.getParticipationType() == ParticipationType.TEAM ? 11 : 1));
            ev.setSubstituteLimit(Math.max(0, dto.substituteLimit));
            ev.setWinPoints(dto.winPoints > 0 ? dto.winPoints : 2);
            ev.setTournament(tournament);
            ev.setDivision(div);
            created.add(eventRepo.save(ev));
        }

        return ResponseEntity.ok(created);
    }

    // 4. Competitors (Tournament-level teams/houses OR Event-level teams/solo entries)
    @GetMapping("/{tournamentId}/competitors")
    public List<Competitor> getCompetitors(
            @RequestHeader("X-Tenant-ID") Long tenantId,
            @PathVariable Long tournamentId) {
        requireTournament(tournamentId, tenantId);
        return competitorRepo.findByTournamentId(tournamentId);
    }

    @PostMapping("/{tournamentId}/competitors")
    public ResponseEntity<?> createCompetitor(
            @RequestHeader("X-Tenant-ID") Long tenantId,
            @PathVariable Long tournamentId,
            @RequestBody CreateCompetitorDTO dto) {
        Tournament tournament = requireTournament(tournamentId, tenantId);

        DivisionNode div = dto.divisionId != null
                ? divisionRepo.findById(dto.divisionId).orElseThrow(() -> new RuntimeException("Division not found"))
                : null;

        TournamentEvent event = dto.eventId != null
                ? eventRepo.findByIdAndTournamentId(dto.eventId, tournamentId)
                        .orElseThrow(() -> new RuntimeException("Event not found in tournament"))
                : null;

        if (event != null && !isDivisionEligible(div, event.getDivision())) {
            return ResponseEntity.status(400).body("Competitor division is not eligible for this event.");
        }
        if (event != null && !isGenderEligible(event.getGenderCategory(), dto.gender)) {
            return ResponseEntity.status(400).body("Competitor gender does not match event category.");
        }

        Competitor c = new Competitor();
        c.setName(dto.name);
        c.setGender(dto.gender);
        c.setTournament(tournament);
        c.setEvent(event);
        c.setDivision(div);

        return ResponseEntity.ok(competitorRepo.save(c));
    }

    // 5. Matches & Schedule (eventId == null means Tournament-level schedule item)
    @GetMapping("/{tournamentId}/matches")
    public List<Match> getMatches(
            @RequestHeader("X-Tenant-ID") Long tenantId,
            @PathVariable Long tournamentId) {
        requireTournament(tournamentId, tenantId);
        return matchRepo.findByTournamentId(tournamentId);
    }

    @PostMapping("/{tournamentId}/matches")
    public ResponseEntity<?> createMatch(
            @RequestHeader("X-Tenant-ID") Long tenantId,
            @PathVariable Long tournamentId,
            @RequestBody CreateMatchDTO dto) {
        Tournament tournament = requireTournament(tournamentId, tenantId);

        TournamentEvent event = dto.eventId != null
                ? eventRepo.findByIdAndTournamentId(dto.eventId, tournamentId)
                        .orElseThrow(() -> new RuntimeException("Event not found"))
                : null;

        Match m = new Match();
        m.setTitle(dto.title);
        m.setScheduledAt(dto.scheduledAt);
        m.setVenue(dto.venue);
        m.setScoreDetails(dto.scoreDetails != null ? dto.scoreDetails : "Scheduled");
        m.setPublic(Boolean.TRUE.equals(dto.isPublic));
        m.setTournament(tournament);
        m.setEvent(event);

        if (dto.competitorAId != null) {
            m.setCompetitorA(competitorRepo.findById(dto.competitorAId).orElse(null));
        }
        if (dto.competitorBId != null) {
            m.setCompetitorB(competitorRepo.findById(dto.competitorBId).orElse(null));
        }

        return ResponseEntity.ok(matchRepo.save(m));
    }

    @PutMapping("/{tournamentId}/matches/{matchId}/result")
    public ResponseEntity<?> updateMatchResult(
            @RequestHeader("X-Tenant-ID") Long tenantId,
            @PathVariable Long tournamentId,
            @PathVariable Long matchId,
            @RequestBody UpdateResultDTO dto) {
        requireTournament(tournamentId, tenantId);
        Match m = matchRepo.findByIdAndTournamentId(matchId, tournamentId)
                .orElseThrow(() -> new RuntimeException("Match not found"));

        if (dto.scoreDetails != null) m.setScoreDetails(dto.scoreDetails);
        if (dto.isPublic != null) m.setPublic(dto.isPublic);
        if (dto.winnerId != null) {
            m.setWinner(competitorRepo.findById(dto.winnerId).orElse(null));
        }

        return ResponseEntity.ok(matchRepo.save(m));
    }

    // 6. Standings & Points Roll-Up (Competitor points + Division/House roll-up)
    @GetMapping("/{tournamentId}/standings")
    public ResponseEntity<?> getStandings(
            @RequestHeader("X-Tenant-ID") Long tenantId,
            @PathVariable Long tournamentId) {
        requireTournament(tournamentId, tenantId);
        List<Match> matches = matchRepo.findByTournamentId(tournamentId);

        Map<Long, Integer> competitorPoints = new HashMap<>();
        Map<Long, String> competitorNames = new HashMap<>();
        Map<Long, DivisionNode> competitorDivisions = new HashMap<>();

        for (Competitor c : competitorRepo.findByTournamentId(tournamentId)) {
            competitorPoints.put(c.getId(), 0);
            competitorNames.put(c.getId(), c.getName());
            competitorDivisions.put(c.getId(), c.getDivision());
        }

        Map<Long, Integer> divisionRollupPoints = new HashMap<>();
        Map<Long, String> divisionNames = new HashMap<>();

        for (Match m : matches) {
            if (m.getWinner() != null) {
                Long winnerId = m.getWinner().getId();
                int pts = m.getEvent() != null ? m.getEvent().getWinPoints() : 2;
                competitorPoints.merge(winnerId, pts, Integer::sum);

                // Roll up points up the division hierarchy (e.g., Section A -> 6th Std)
                DivisionNode div = competitorDivisions.get(winnerId);
                while (div != null) {
                    divisionRollupPoints.merge(div.getId(), pts, Integer::sum);
                    divisionNames.putIfAbsent(div.getId(), div.getName());
                    div = div.getParent();
                }
            }
        }

        return ResponseEntity.ok(Map.of(
                "competitorPoints", competitorPoints,
                "competitorNames", competitorNames,
                "divisionRollupPoints", divisionRollupPoints,
                "divisionNames", divisionNames
        ));
    }

    private Tournament requireTournament(Long tournamentId, Long tenantId) {
        return tournamentRepo.findByIdAndTenantId(tournamentId, tenantId)
                .orElseThrow(() -> new RuntimeException("Tournament not found for this tenant"));
    }

    private boolean isDivisionEligible(DivisionNode competitorDiv, DivisionNode eventDiv) {
        if (eventDiv == null) return true;
        DivisionNode curr = competitorDiv;
        while (curr != null) {
            if (curr.getId().equals(eventDiv.getId())) return true;
            curr = curr.getParent();
        }
        return false;
    }

    private boolean isGenderEligible(GenderCategory category, String playerGender) {
        if (category == null || category == GenderCategory.OPEN || category == GenderCategory.MIXED) {
            return true;
        }
        return playerGender != null && category.name().equalsIgnoreCase(playerGender);
    }

    // DTOs
    public static class CreateTournamentDTO {
        public String title;
        public Boolean isPublic;
        public CompetitorScope competitorScope;
        public StandingsMode standingsMode;
        public String maleLabel;
        public String femaleLabel;
    }

    public static class CreateDivisionDTO {
        public String name;
        public Long parentId;
    }

    public static class CreateEventDTO {
        public String title;
        public ParticipationType participationType;
        public GenderCategory genderCategory;
        public int squadSize;
        public int substituteLimit;
        public int winPoints;
        public Long divisionId;
        public Boolean cloneToDirectChildren;
    }

    public static class CreateCompetitorDTO {
        public String name;
        public String gender;
        public Long eventId;
        public Long divisionId;
    }

    public static class CreateMatchDTO {
        public String title;
        public LocalDateTime scheduledAt;
        public String venue;
        public String scoreDetails;
        public Boolean isPublic;
        public Long eventId;
        public Long competitorAId;
        public Long competitorBId;
    }

    public static class UpdateResultDTO {
        public String scoreDetails;
        public Boolean isPublic;
        public Long winnerId;
    }
}