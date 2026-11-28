package com.example.saas.model;

import com.example.saas.model.TournamentEnums.GenderCategory;
import com.example.saas.model.TournamentEnums.ParticipationType;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

@Entity
@Table(name = "tournament_events")
public class TournamentEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title; // e.g., "Cricket", "100m Running Race"

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ParticipationType participationType = ParticipationType.TEAM;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private GenderCategory genderCategory = GenderCategory.OPEN;

    private int squadSize = 1;
    private int substituteLimit = 0;
    private int winPoints = 2;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_id", nullable = false)
    @JsonIgnore
    private Tournament tournament;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "division_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "tournament"})
    private DivisionNode division; // null = tournament-level event

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public ParticipationType getParticipationType() { return participationType; }
    public void setParticipationType(ParticipationType participationType) { this.participationType = participationType; }

    public GenderCategory getGenderCategory() { return genderCategory; }
    public void setGenderCategory(GenderCategory genderCategory) { this.genderCategory = genderCategory; }

    public int getSquadSize() { return squadSize; }
    public void setSquadSize(int squadSize) { this.squadSize = squadSize; }

    public int getSubstituteLimit() { return substituteLimit; }
    public void setSubstituteLimit(int substituteLimit) { this.substituteLimit = substituteLimit; }

    public int getWinPoints() { return winPoints; }
    public void setWinPoints(int winPoints) { this.winPoints = winPoints; }

    public Tournament getTournament() { return tournament; }
    public void setTournament(Tournament tournament) { this.tournament = tournament; }

    public DivisionNode getDivision() { return division; }
    public void setDivision(DivisionNode division) { this.division = division; }
}