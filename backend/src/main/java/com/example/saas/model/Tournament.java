package com.example.saas.model;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

import com.example.saas.model.TournamentEnums.CompetitorScope;
import com.example.saas.model.TournamentEnums.StandingsMode;

@Entity
@Table(name = "tournaments")

public class Tournament {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String title;
    private boolean isPublic = true;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CompetitorScope competitorScope = CompetitorScope.EVENT_LEVEL;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StandingsMode standingsMode = StandingsMode.PER_EVENT;

    @Column(nullable = false)
    private String maleLabel = "Men";     // "Men" for corporate/club, "Boys" for school

    @Column(nullable = false)
    private String femaleLabel = "Women"; // "Women" for corporate/club, "Girls" for school
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    @JsonIgnore
    private Tenant tenant;
    
    @OneToMany(mappedBy = "tournament", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    private List<DivisionNode> divisions = new ArrayList<>();

    @OneToMany(mappedBy = "tournament", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    private List<TournamentEvent> events = new ArrayList<>();

    @OneToMany(mappedBy = "tournament", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    private List<Competitor> competitors = new ArrayList<>();

    @OneToMany(mappedBy = "tournament", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    private List<Match> matches = new ArrayList<>();

    public Tournament() {}
    // Getters and Setters
    public Long getId() { return id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public boolean isPublic() { return isPublic; }
    public void setPublic(boolean isPublic) { this.isPublic = isPublic; }
    public Tenant getTenant() { return tenant; }
    public void setTenant(Tenant tenant) { this.tenant = tenant; }
    
    public CompetitorScope getCompetitorScope() { return competitorScope; }
    public void setCompetitorScope(CompetitorScope competitorScope) { this.competitorScope = competitorScope; }

    public StandingsMode getStandingsMode() { return standingsMode; }
    public void setStandingsMode(StandingsMode standingsMode) { this.standingsMode = standingsMode; }

    public String getMaleLabel() { return maleLabel; }
    public void setMaleLabel(String maleLabel) { this.maleLabel = maleLabel; }

    public String getFemaleLabel() { return femaleLabel; }
    public void setFemaleLabel(String femaleLabel) { this.femaleLabel = femaleLabel; }

}