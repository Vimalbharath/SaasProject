import React from 'react';
import { useParams, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import {
    useGetPublicDivisions,
    useGetPublicEvents,
    useGetPublicCompetitors,
    useGetPublicMatches,
    useGetPublicTournaments,
} from '@saas/api-client';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

type TabKey = 'DIVISIONS' | 'GAMES' | 'TEAMS' | 'SCHEDULE';

export const PublicTournamentDetailsPage: React.FC = () => {
    const { tournamentId: rawId } = useParams<{ tournamentId: string }>();
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const location = useLocation();

    const tournamentId = Number(rawId) || 0;
    const activeTab = (searchParams.get('tab') as TabKey) || 'DIVISIONS';
    const selectedDivisionId = searchParams.get('divisionId')
        ? Number(searchParams.get('divisionId'))
        : null;

    // Fallback to fetching public tournaments if page was opened directly via URL/refresh
    const passedTournament = (location.state as any)?.tournament;
    const { data: publicTournamentsRes } = useGetPublicTournaments({
        query: { enabled: !passedTournament && !!tournamentId },
    });

    const tournamentList = Array.isArray(publicTournamentsRes?.data)
        ? publicTournamentsRes?.data
        : Array.isArray(publicTournamentsRes)
            ? publicTournamentsRes
            : [];

    const tournament =
        passedTournament ||
        tournamentList?.find((t: any) => Number(t.id) === tournamentId);

    const { data: divisionsRes } = useGetPublicDivisions(tournamentId, {
        query: { enabled: !!tournamentId },
    });
    const { data: eventsRes } = useGetPublicEvents(tournamentId, {
        query: { enabled: !!tournamentId },
    });
    const { data: competitorsRes } = useGetPublicCompetitors(tournamentId, {
        query: { enabled: !!tournamentId },
    });
    const { data: matchesRes } = useGetPublicMatches(tournamentId, {
        query: { enabled: !!tournamentId },
    });

    const divisions: any[] = Array.isArray(divisionsRes?.data)
        ? (divisionsRes?.data as any[])
        : Array.isArray(divisionsRes)
            ? (divisionsRes as any[])
            : [];
    const events: any[] = Array.isArray(eventsRes?.data)
        ? (eventsRes?.data as any[])
        : Array.isArray(eventsRes)
            ? (eventsRes as any[])
            : [];
    const competitors: any[] = Array.isArray(competitorsRes?.data)
        ? (competitorsRes?.data as any[])
        : Array.isArray(competitorsRes)
            ? (competitorsRes as any[])
            : [];
    const matches: any[] = Array.isArray(matchesRes?.data)
        ? (matchesRes?.data as any[])
        : Array.isArray(matchesRes)
            ? (matchesRes as any[])
            : [];

    const handleTabChange = (tab: TabKey) => {
        const next = new URLSearchParams(searchParams);
        next.set('tab', tab);
        setSearchParams(next);
    };

    const handleSelectDivision = (divId: number | null) => {
        const next = new URLSearchParams(searchParams);
        if (divId) next.set('divisionId', String(divId));
        else next.delete('divisionId');
        setSearchParams(next);
    };

    const filteredEvents = selectedDivisionId
        ? events.filter(
            (ev) =>
                ev.division?.id === selectedDivisionId ||
                ev.division?.parent?.id === selectedDivisionId
        )
        : events;

    const filteredCompetitors = selectedDivisionId
        ? competitors.filter(
            (c) =>
                c.division?.id === selectedDivisionId ||
                c.division?.parent?.id === selectedDivisionId
        )
        : competitors;

    const filteredMatches = selectedDivisionId
        ? matches.filter(
            (m) =>
                m.event?.division?.id === selectedDivisionId ||
                m.event?.division?.parent?.id === selectedDivisionId
        )
        : matches;

    return (
        <div style={styles.container}>
            <div style={styles.sectionHeader}>
                <div>

                    <h2 style={{ ...styles.sectionTitle, marginTop: '6px' }}>
                        {tournament?.title || tournament?.name || `Tournament #${tournamentId}`}
                    </h2>
                    {tournament?.tenantName && (
                        <p style={styles.sectionSub}>Hosted by {tournament.tenantName}</p>
                    )}
                    <h4 style={styles.tierBadge}>PUBLIC READ-ONLY ACCESS</h4>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {selectedDivisionId && (
                        <button style={styles.secondaryBtn} onClick={() => handleSelectDivision(null)}>
                            Clear Division Filter
                        </button>
                    )}
                    <button style={styles.secondaryBtn} onClick={() => navigate('/')}>
                        ← Back to Tournaments Grid
                    </button>
                </div>
            </div>

            <div style={styles.card}>
                {/* Sub-tab Selection */}
                <div
                    style={{
                        display: 'flex',
                        gap: '8px',
                        marginBottom: '20px',
                        borderBottom: '1px solid #e2e8f0',
                        paddingBottom: '12px',
                        flexWrap: 'wrap',
                    }}
                >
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

                {/* Divisions View */}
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
                                        cursor: 'pointer',
                                        borderColor:
                                            selectedDivisionId === d.id ? '#2563eb' : '#e2e8f0',
                                    }}
                                    onClick={() => handleSelectDivision(d.id)}
                                >
                                    <span style={styles.tierBadge}>Division #{d.id}</span>
                                    <h4 style={{ ...styles.gridCardTitle, marginTop: '8px' }}>
                                        {d.parent ? `${d.parent.name} → ${d.name}` : d.name}
                                    </h4>
                                    <p style={styles.gridCardDesc}>
                                        Filter games & matches by this division →
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Games View */}
                {activeTab === 'GAMES' && (
                    <div style={styles.grid}>
                        {filteredEvents.length === 0 ? (
                            <p style={{ color: '#64748b' }}>No games found for this selection.</p>
                        ) : (
                            filteredEvents.map((ev: any) => (
                                <div key={ev.id} style={styles.gridCard}>
                                    <span style={styles.tierBadge}>{ev.participationType}</span>
                                    <h4 style={{ ...styles.gridCardTitle, marginTop: '8px' }}>
                                        {ev.title}
                                    </h4>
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

                {/* Teams View */}
                {activeTab === 'TEAMS' && (
                    <div style={styles.grid}>
                        {filteredCompetitors.length === 0 ? (
                            <p style={{ color: '#64748b' }}>
                                No teams or players found for this selection.
                            </p>
                        ) : (
                            filteredCompetitors.map((c: any) => (
                                <div key={c.id} style={styles.gridCard}>
                                    <span style={styles.tierBadge}>{c.gender || 'OPEN'}</span>
                                    <h4 style={{ ...styles.gridCardTitle, marginTop: '8px' }}>
                                        {c.name}
                                    </h4>
                                    {c.event && <p style={styles.sectionSub}>Game: {c.event.title}</p>}
                                    {c.division && (
                                        <p style={{ ...styles.sectionSub, color: '#2563eb' }}>
                                            Division: {c.division.name}
                                        </p>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Schedule View */}
                {activeTab === 'SCHEDULE' && (
                    <div style={styles.grid}>
                        {filteredMatches.length === 0 ? (
                            <p style={{ color: '#64748b' }}>
                                No matches scheduled for this selection.
                            </p>
                        ) : (
                            filteredMatches.map((m: any) => (
                                <div key={m.id} style={styles.scoreCard}>
                                    <div style={styles.liveIndicator}>
                                        ● {m.scoreDetails || 'SCHEDULED'}
                                    </div>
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
        </div>
    );
};