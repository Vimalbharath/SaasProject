package com.example.saas.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

@Entity
@Table(name = "competitors")
public class Competitor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name; // e.g., "CSK", "Red House", "6th Strikers", or "Aarav"

    private String gender; // "MALE", "FEMALE", or null

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_id", nullable = false)
    @JsonIgnore
    private Tournament tournament;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "tournament"})
    private TournamentEvent event; // null when TOURNAMENT_LEVEL

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "division_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "tournament"})
    private DivisionNode division; // optional division/section tag

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public Tournament getTournament() { return tournament; }
    public void setTournament(Tournament tournament) { this.tournament = tournament; }

    public TournamentEvent getEvent() { return event; }
    public void setEvent(TournamentEvent event) { this.event = event; }

    public DivisionNode getDivision() { return division; }
    public void setDivision(DivisionNode division) { this.division = division; }
}