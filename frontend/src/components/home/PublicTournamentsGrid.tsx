import React, { useState, useEffect } from 'react';
import { useGetDivisions, useGetEvents, useGetCompetitors, useGetMatches } from '@saas/api-client';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

interface Props {
    tournaments: any;
    onRefresh: () => void;
}

export const PublicTournamentsGrid: React.FC<Props> = ({ tournaments, onRefresh }) => {
    const [selectedTournament, setSelectedTournament] = useState<any | null>(null);
    const [selectedDivisionId, setSelectedDivisionId] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState<'DIVISIONS' | 'GAMES' | 'TEAMS' | 'SCHEDULE'>('DIVISIONS');

    // Sync state with URL params
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const tourId = params.get('tournamentId');
        const divId = params.get('divisionId');
        const tab = params.get('tab') as any;

        if (tourId && Array.isArray(tournaments)) {
            const found = tournaments.find((t: any) => String(t.id) === tourId);
            if (found) setSelectedTournament(found);
        }
        if (divId) setSelectedDivisionId(Number(divId));
        if (tab) setActiveTab(tab);
    }, [tournaments]);

    const updateUrlParams = (tourId: number | null, divId: number | null, tabStr: string) => {
        const params = new URLSearchParams(window.location.search);
        if (tourId) params.set('tournamentId', String(tourId));
        else params.delete('tournamentId');

        if (divId) params.set('divisionId', String(divId));
        else params.delete('divisionId');

        if (tabStr) params.set('tab', tabStr);
        else params.delete('tab');

        const newUrl = `${window.location.pathname}?${params.toString()}`;
        window.history.pushState({}, '', newUrl);
    };

    const handleSelectTournament = (t: any) => {
        setSelectedTournament(t);
        setSelectedDivisionId(null);
        setActiveTab('DIVISIONS');
        updateUrlParams(t.id, null, 'DIVISIONS');
    };

    const handleBackToTournaments = () => {
        setSelectedTournament(null);
        setSelectedDivisionId(null);
        updateUrlParams(null, null, '');
    };

    const handleSelectDivision = (divId: number | null) => {
        setSelectedDivisionId(divId);
        updateUrlParams(selectedTournament?.id, divId, activeTab);
    };

    const handleTabChange = (tab: 'DIVISIONS' | 'GAMES' | 'TEAMS' | 'SCHEDULE') => {
        setActiveTab(tab);
        updateUrlParams(selectedTournament?.id, selectedDivisionId, tab);
    };

    const tournamentId = selectedTournament?.id || 0;

    const { data: divisionsRes } = useGetDivisions(tournamentId, {
        query: { enabled: !!tournamentId },
    });
    const { data: eventsRes } = useGetEvents(tournamentId, {
        query: { enabled: !!tournamentId },
    });
    const { data: competitorsRes } = useGetCompetitors(tournamentId, {
        query: { enabled: !!tournamentId },
    });
    const { data: matchesRes } = useGetMatches(tournamentId, {
        query: { enabled: !!tournamentId },
    });

    const divisions: any[] = Array.isArray(divisionsRes?.data) ? (divisionsRes?.data as any[]) : Array.isArray(divisionsRes) ? (divisionsRes as any[]) : [];
    const events: any[] = Array.isArray(eventsRes?.data) ? (eventsRes?.data as any[]) : Array.isArray(eventsRes) ? (eventsRes as any[]) : [];
    const competitors: any[] = Array.isArray(competitorsRes?.data) ? (competitorsRes?.data as any[]) : Array.isArray(competitorsRes) ? (competitorsRes as any[]) : [];
    const matches: any[] = Array.isArray(matchesRes?.data) ? (matchesRes?.data as any[]) : Array.isArray(matchesRes) ? (matchesRes as any[]) : [];

    // Filter by selected division if set
    const filteredEvents = selectedDivisionId
        ? events.filter((ev) => ev.division?.id === selectedDivisionId || ev.division?.parent?.id === selectedDivisionId)
        : events;

    const filteredCompetitors = selectedDivisionId
        ? competitors.filter((c) => c.division?.id === selectedDivisionId || c.division?.parent?.id === selectedDivisionId)
        : competitors;

    const filteredMatches = selectedDivisionId
        ? matches.filter((m) => m.event?.division?.id === selectedDivisionId || m.event?.division?.parent?.id === selectedDivisionId)
        : matches;

    const tournamentList = Array.isArray(tournaments) ? tournaments : [];

    return (
        <section id="live-scores" style={{ marginBottom: '48px' }}>
            <div style={styles.sectionHeader}>
                <div>
                    <h2 style={styles.sectionTitle}>Public Tournaments Scoreboard</h2>
                    <p style={styles.sectionSub}>Public read-only view for games, divisions, teams, and match schedules.</p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {selectedTournament && (
                        <button style={styles.secondaryBtn} onClick={handleBackToTournaments}>
                            ← Back to Tournaments Grid
                        </button>
                    )}
                    <button style={styles.secondaryBtn} onClick={onRefresh}>
                        Refresh Scores
                    </button>
                </div>
            </div>

            {!selectedTournament ? (
                <div style={styles.grid}>
                    {tournamentList.length === 0 && (
                        <p style={{ color: '#64748b' }}>No public tournaments currently available.</p>
                    )}
                    {tournamentList.map((tournament: any) => (
                        <div
                            key={tournament.id}
                            style={styles.scoreCard}
                            onClick={() => handleSelectTournament(tournament)}
                        >
                            <div style={styles.liveIndicator}>● PUBLIC TOURNAMENT</div>
                            <h3 style={styles.gridCardTitle}>{tournament.tenantName}</h3>
                            <h3 style={styles.gridCardTitle}>{tournament.title || tournament.name}</h3>
                            <span style={styles.tierBadge}>{tournament.competitorScope || 'EVENT_LEVEL'}</span>
                            <p style={{ ...styles.sectionSub, marginTop: '8px' }}>
                                Click to view Divisions, Games, Teams & Schedules →
                            </p>
                        </div>
                    ))}
                </div>
            ) : (
                <div style={styles.card}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <div>
                            <span style={styles.tierBadge}>PUBLIC READ-ONLY ACCESS</span>
                            <h3 style={{ margin: '6px 0 0 0', fontSize: '24px' }}>
                                {selectedTournament.title || selectedTournament.name}
                            </h3>
                        </div>
                        {selectedDivisionId && (
                            <button style={styles.secondaryBtn} onClick={() => handleSelectDivision(null)}>
                                Clear Division Filter
                            </button>
                        )}
                    </div>

                    {/* Sub-tab Selection */}
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', flexWrap: 'wrap' }}>
                        <button
                            style={activeTab === 'DIVISIONS' ? styles.primaryBtn : styles.secondaryBtn}
                            onClick={() => handleTabChange('DIVISIONS')}
                        >
                            Divisions ({divisions.length})
                        </button>
                        <button
                            style={activeTab === 'GAMES' ? styles.primaryBtn : styles.secondaryBtn}
                            onClick={() => handleTabChange('GAMES')}
                        >
                            Games ({filteredEvents.length})
                        </button>
                        <button
                            style={activeTab === 'TEAMS' ? styles.primaryBtn : styles.secondaryBtn}
                            onClick={() => handleTabChange('TEAMS')}
                        >
                            Teams & Players ({filteredCompetitors.length})
                        </button>
                        <button
                            style={activeTab === 'SCHEDULE' ? styles.primaryBtn : styles.secondaryBtn}
                            onClick={() => handleTabChange('SCHEDULE')}
                        >
                            Match Schedule ({filteredMatches.length})
                        </button>
                    </div>

                    {/* Divisions View Grid */}
                    {activeTab === 'DIVISIONS' && (
                        <div style={styles.grid}>
                            {divisions.length === 0 ? (
                                <p style={{ color: '#64748b' }}>No divisions listed for this tournament.</p>
                            ) : (
                                divisions.map((d: any) => (
                                    <div
                                        key={d.id}
                                        style={{
                                            ...styles.gridCard,
                                            borderColor: selectedDivisionId === d.id ? '#2563eb' : '#e2e8f0',
                                        }}
                                        onClick={() => handleSelectDivision(d.id)}
                                    >
                                        <span style={styles.tierBadge}>Division #{d.id}</span>
                                        <h4 style={{ ...styles.gridCardTitle, marginTop: '8px' }}>
                                            {d.parent ? `${d.parent.name} → ${d.name}` : d.name}
                                        </h4>
                                        <p style={styles.gridCardDesc}>Filter games & matches by this division →</p>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {/* Games View Grid */}
                    {activeTab === 'GAMES' && (
                        <div style={styles.grid}>
                            {filteredEvents.length === 0 ? (
                                <p style={{ color: '#64748b' }}>No games found for this selection.</p>
                            ) : (
                                filteredEvents.map((ev: any) => (
                                    <div key={ev.id} style={styles.gridCard}>
                                        <span style={styles.tierBadge}>{ev.participationType}</span>
                                        <h4 style={{ ...styles.gridCardTitle, marginTop: '8px' }}>{ev.title}</h4>
                                        <p style={styles.sectionSub}>
                                            Category: {ev.genderCategory} | Squad Size: {ev.squadSize || 1}
                                        </p>
                                        {ev.division && (
                                            <p style={{ ...styles.sectionSub, color: '#2563eb' }}>
                                                Division: {ev.division.name}
                                            </p>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {/* Teams View Grid */}
                    {activeTab === 'TEAMS' && (
                        <div style={styles.grid}>
                            {filteredCompetitors.length === 0 ? (
                                <p style={{ color: '#64748b' }}>No teams or players found for this selection.</p>
                            ) : (
                                filteredCompetitors.map((c: any) => (
                                    <div key={c.id} style={styles.gridCard}>
                                        <span style={styles.tierBadge}>{c.gender || 'OPEN'}</span>
                                        <h4 style={{ ...styles.gridCardTitle, marginTop: '8px' }}>{c.name}</h4>
                                        {c.event && <p style={styles.sectionSub}>Game: {c.event.title}</p>}
                                        {c.division && <p style={{ ...styles.sectionSub, color: '#2563eb' }}>Division: {c.division.name}</p>}
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {/* Schedule View Grid */}
                    {activeTab === 'SCHEDULE' && (
                        <div style={styles.grid}>
                            {filteredMatches.length === 0 ? (
                                <p style={{ color: '#64748b' }}>No matches scheduled for this selection.</p>
                            ) : (
                                filteredMatches.map((m: any) => (
                                    <div key={m.id} style={styles.scoreCard}>
                                        <div style={styles.liveIndicator}>● {m.scoreDetails || 'SCHEDULED'}</div>
                                        <h4 style={styles.gridCardTitle}>{m.title}</h4>
                                        {m.event && <p style={styles.sectionSub}>Game: {m.event.title}</p>}
                                        {m.venue && <p style={styles.sectionSub}>Venue: {m.venue}</p>}
                                        {m.scheduledAt && (
                                            <p style={{ ...styles.sectionSub, fontSize: '12px' }}>
                                                Time: {new Date(m.scheduledAt).toLocaleString()}
                                            </p>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            )}
        </section>
    );
};
