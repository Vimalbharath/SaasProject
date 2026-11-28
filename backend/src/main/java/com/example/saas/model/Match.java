package com.example.saas.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "matches")
public class Match {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title; // e.g., "CSK vs MI" or "Opening Ceremony"

    private LocalDateTime scheduledAt;
    private String venue;
    private String scoreDetails;

    @Column(name = "is_public", nullable = false)
    private boolean isPublic = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_id", nullable = false)
    @JsonIgnore
    private Tournament tournament;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "tournament"})
    private TournamentEvent event; // null = tournament-level schedule item

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "competitor_a_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "tournament"})
    private Competitor competitorA;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "competitor_b_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "tournament"})
    private Competitor competitorB;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "winner_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "tournament"})
    private Competitor winner;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public LocalDateTime getScheduledAt() { return scheduledAt; }
    public void setScheduledAt(LocalDateTime scheduledAt) { this.scheduledAt = scheduledAt; }

    public String getVenue() { return venue; }
    public void setVenue(String venue) { this.venue = venue; }

    public String getScoreDetails() { return scoreDetails; }
    public void setScoreDetails(String scoreDetails) { this.scoreDetails = scoreDetails; }

    @JsonProperty("isPublic")
    public boolean isPublic() { return isPublic; }

    @JsonProperty("isPublic")
    public void setPublic(boolean isPublic) { this.isPublic = isPublic; }

    public Tournament getTournament() { return tournament; }
    public void setTournament(Tournament tournament) { this.tournament = tournament; }

    public TournamentEvent getEvent() { return event; }
    public void setEvent(TournamentEvent event) { this.event = event; }

    public Competitor getCompetitorA() { return competitorA; }
    public void setCompetitorA(Competitor competitorA) { this.competitorA = competitorA; }

    public Competitor getCompetitorB() { return competitorB; }
    public void setCompetitorB(Competitor competitorB) { this.competitorB = competitorB; }

    public Competitor getWinner() { return winner; }
    public void setWinner(Competitor winner) { this.winner = winner; }
}