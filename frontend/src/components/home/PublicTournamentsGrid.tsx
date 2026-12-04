import React from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';
import { SkeletonCardGrid } from '../BackendStatusUI';

interface Props {
    tournaments: any;
    isLoading?: boolean;
    onRefresh: () => void;
}

export const PublicTournamentsGrid: React.FC<Props> = ({
    tournaments,
    isLoading = false,
    onRefresh,
}) => {
    const navigate = useNavigate();
    const tournamentList = Array.isArray(tournaments) ? tournaments : [];

    const handleSelectTournament = (tournament: any) => {
        navigate(`/tournaments/${tournament.id}`, {
            state: { tournament },
        });
    };

    return (
        <section id="live-scores" style={{ marginBottom: '48px' }}>
            <div style={styles.sectionHeader}>
                <div>
                    <h2 style={styles.sectionTitle}>Public Tournaments Scoreboard</h2>
                    <p style={styles.sectionSub}>
                        Public read-only view for games, divisions, teams, and match schedules.
                    </p>
                </div>
                <button style={styles.secondaryBtn} onClick={onRefresh}>
                    Refresh Scores
                </button>
            </div>

            {isLoading ? (
                <SkeletonCardGrid count={3} gridStyle={styles.grid} />
            ) : tournamentList.length === 0 ? (
                <p style={{ color: '#64748b' }}>No public tournaments currently available.</p>
            ) : (
                <div style={styles.grid}>
                    {tournamentList.map((tournament: any) => (
                        <div
                            key={tournament.id}
                            style={{ ...styles.scoreCard, cursor: 'pointer' }}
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
            )}
        </section>
    );
};