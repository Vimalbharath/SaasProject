import React, { useState } from 'react';
import { useCreateCompetitor } from '@saas/api-client';
import { formatGenderLabel } from '../../utils/categoryLabels';
import { TournamentDTO } from './TournamentBuilderView';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

interface Props {
    tournament: TournamentDTO;
    divisions: any[];
    events: any[];
    competitors: any[];
    onChanged: () => void;
}

export const CompetitorManager: React.FC<Props> = ({
    tournament,
    divisions,
    events,
    competitors,
    onChanged,
}) => {
    const [name, setName] = useState('');
    const [gender, setGender] = useState('');
    const [eventId, setEventId] = useState('');
    const [divisionId, setDivisionId] = useState('');

    const createCompetitorMutation = useCreateCompetitor();
    const isTournamentLevel = tournament.competitorScope === 'TOURNAMENT_LEVEL';

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        createCompetitorMutation.mutate(
            {
                tournamentId: tournament.id,
                data: {
                    name: name.trim(),
                    gender: gender || undefined,
                    eventId: isTournamentLevel ? undefined : eventId ? Number(eventId) : undefined,
                    divisionId: divisionId ? Number(divisionId) : undefined,
                },
            },
            {
                onSuccess: () => {
                    setName('');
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
            <p style={styles.sectionSub}>
                {isTournamentLevel
                    ? 'Tournament-Level Mode: Add teams or houses once (e.g., CSK, MI or Red House, Blue House).'
                    : 'Event-Level Mode: Register teams or solo participants under a specific game.'}
            </p>
            <form onSubmit={handleAdd} style={styles.formGrid}>
                <div>
                    <label style={styles.label}>Team / House / Player Name</label>
                    <input
                        style={styles.input}
                        placeholder={isTournamentLevel ? 'e.g., Red House or CSK' : 'e.g., 6th Strikers or Aarav'}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>

                {!isTournamentLevel && (
                    <div>
                        <label style={styles.label}>Game / Event</label>
                        <select style={styles.input} value={eventId} onChange={(e) => setEventId(e.target.value)} required>
                            <option value="">Select Game...</option>
                            {events.map((ev) => (
                                <option key={ev.id} value={ev.id}>
                                    {ev.title} ({formatGenderLabel(ev.genderCategory, tournament)})
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                <div>
                    <label style={styles.label}>Division / Section (Optional)</label>
                    <select style={styles.input} value={divisionId} onChange={(e) => setDivisionId(e.target.value)}>
                        <option value="">None</option>
                        {divisions.map((d) => (
                            <option key={d.id} value={d.id}>
                                {d.parent ? `${d.parent.name} → ${d.name}` : d.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label style={styles.label}>Category ({tournament.maleLabel || 'Men'}/{tournament.femaleLabel || 'Women'})</label>
                    <select style={styles.input} value={gender} onChange={(e) => setGender(e.target.value)}>
                        <option value="">Not Specified</option>
                        <option value="MALE">{formatGenderLabel('MALE', tournament)}</option>
                        <option value="FEMALE">{formatGenderLabel('FEMALE', tournament)}</option>
                    </select>
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                    <button
                        type="submit"
                        style={styles.primaryBtn}
                        disabled={createCompetitorMutation.isPending}
                    >
                        {createCompetitorMutation.isPending ? 'Adding...' : '+ Add Participant / Team'}
                    </button>
                </div>
            </form>

            <div style={{ marginTop: '16px' }}>
                {competitors.map((c) => (
                    <div key={c.id} style={styles.listRow}>
                        <span>
                            <strong>{c.name}</strong>
                            {c.event && <span style={{ color: '#2563eb' }}> • {c.event.title}</span>}
                            {c.division && <span style={{ color: '#64748b' }}> • {c.division.name}</span>}
                        </span>
                        {c.gender && <span style={styles.tierBadge}>{formatGenderLabel(c.gender, tournament)}</span>}
                    </div>
                ))}
            </div>
        </div>
    );
};
