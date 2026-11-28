import React, { useState } from 'react';
import { useCreateMatch } from '@saas/api-client';
import { TournamentDTO } from './TournamentBuilderView';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

interface Props {
    tournament: TournamentDTO;
    events: any[];
    competitors: any[];
    matches: any[];
    onChanged: () => void;
}

export const MatchScheduleManager: React.FC<Props> = ({
    tournament,
    events,
    competitors,
    matches,
    onChanged,
}) => {
    const [eventId, setEventId] = useState('');
    const [title, setTitle] = useState('');
    const [scheduledAt, setScheduledAt] = useState('');
    const [venue, setVenue] = useState('');
    const [competitorAId, setCompetitorAId] = useState('');
    const [competitorBId, setCompetitorBId] = useState('');

    const createMatchMutation = useCreateMatch();

    const availableCompetitors = eventId
        ? competitors.filter((c) => !c.event || c.event.id === Number(eventId))
        : competitors;

    const handleSchedule = (e: React.FormEvent) => {
        e.preventDefault();
        const compA = competitors.find((c) => c.id === Number(competitorAId));
        const compB = competitors.find((c) => c.id === Number(competitorBId));
        const computedTitle =
            title.trim() || (compA && compB ? `${compA.name} vs ${compB.name}` : 'Tournament Event');

        createMatchMutation.mutate(
            {
                tournamentId: tournament.id,
                data: {
                    title: computedTitle,
                    scheduledAt: scheduledAt || undefined,
                    venue: venue.trim() || undefined,
                    isPublic: true,
                    eventId: eventId ? Number(eventId) : undefined,
                    competitorAId: competitorAId ? Number(competitorAId) : undefined,
                    competitorBId: competitorBId ? Number(competitorBId) : undefined,
                },
            },
            {
                onSuccess: () => {
                    setTitle('');
                    setCompetitorAId('');
                    setCompetitorBId('');
                    onChanged();
                },
                onError: (err: any) => {
                    alert(err.response?.data || err.message);
                },
            }
        );
    };

    return (
        <div>
            <form onSubmit={handleSchedule} style={styles.formGrid}>
                <div>
                    <label style={styles.label}>Scope (Game or Tournament-Wide)</label>
                    <select style={styles.input} value={eventId} onChange={(e) => setEventId(e.target.value)}>
                        <option value="">Tournament-Level Schedule (e.g., Opening / Finals)</option>
                        {events.map((ev) => (
                            <option key={ev.id} value={ev.id}>{ev.title}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label style={styles.label}>Schedule / Match Title</label>
                    <input
                        style={styles.input}
                        placeholder="Auto-filled if Team A vs Team B selected"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </div>
                <div>
                    <label style={styles.label}>Team / Competitor A (Optional)</label>
                    <select style={styles.input} value={competitorAId} onChange={(e) => setCompetitorAId(e.target.value)}>
                        <option value="">None</option>
                        {availableCompetitors.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label style={styles.label}>Team / Competitor B (Optional)</label>
                    <select style={styles.input} value={competitorBId} onChange={(e) => setCompetitorBId(e.target.value)}>
                        <option value="">None</option>
                        {availableCompetitors.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label style={styles.label}>Date & Time</label>
                    <input
                        type="datetime-local"
                        style={styles.input}
                        value={scheduledAt}
                        onChange={(e) => setScheduledAt(e.target.value)}
                    />
                </div>
                <div>
                    <label style={styles.label}>Venue / Ground</label>
                    <input
                        style={styles.input}
                        placeholder="e.g., Main Ground"
                        value={venue}
                        onChange={(e) => setVenue(e.target.value)}
                    />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                    <button
                        type="submit"
                        style={styles.primaryBtn}
                        disabled={createMatchMutation.isPending}
                    >
                        {createMatchMutation.isPending ? 'Scheduling...' : '+ Add to Schedule'}
                    </button>
                </div>
            </form>

            <div style={{ marginTop: '20px' }}>
                {matches.map((m) => (
                    <div key={m.id} style={styles.listRow}>
                        <div>
                            <strong>{m.title}</strong>{' '}
                            <span style={styles.tierBadge}>
                                {m.event ? m.event.title : 'TOURNAMENT LEVEL'}
                            </span>
                            {m.scheduledAt && (
                                <span style={{ marginLeft: '8px', color: '#64748b' }}>
                                    • {new Date(m.scheduledAt).toLocaleString()}
                                </span>
                            )}
                            {m.venue && <span style={{ color: '#64748b' }}> • {m.venue}</span>}
                        </div>
                        <span style={styles.tierBadge}>{m.scoreDetails}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};
