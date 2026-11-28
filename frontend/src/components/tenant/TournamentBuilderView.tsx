import React, { useState, useEffect } from 'react';
import {
    useGetTournaments,
    useCreateTournament,
    useGetDivisions,
    useGetEvents,
    useGetCompetitors,
    useGetMatches,
} from '@saas/api-client';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';
import { DivisionTreeManager } from './DivisionTreeManager';
import { EventTemplateBuilder } from './EventTemplateBuilder';
import { CompetitorManager } from './CompetitorManager';
import { MatchScheduleManager } from './MatchScheduleManager';

export interface TournamentDTO {
    id: number;
    title?: string;
    name?: string;
    competitorScope?: 'TOURNAMENT_LEVEL' | 'EVENT_LEVEL';
    standingsMode?: 'PER_EVENT' | 'TOURNAMENT_ROLLUP';
    maleLabel?: string;
    femaleLabel?: string;
    isPublic?: boolean;
    public?: boolean;
}

interface Props {
    externalTournaments?: any[];
    selectedTournamentId?: number | null;
    onSelectTournament?: (id: number | null) => void;
}

const PRESETS = {
    IPL: {
        label: 'Single-Sport League (IPL Style)',
        competitorScope: 'TOURNAMENT_LEVEL' as const,
        standingsMode: 'PER_EVENT' as const,
        maleLabel: 'Men',
        femaleLabel: 'Women',
    },
    CORPORATE: {
        label: 'Multi-Sport Corporate Meet (HTC Style)',
        competitorScope: 'EVENT_LEVEL' as const,
        standingsMode: 'PER_EVENT' as const,
        maleLabel: 'Men',
        femaleLabel: 'Women',
    },
    HOUSE_SCHOOL: {
        label: 'House Championship (Red / Blue / Green)',
        competitorScope: 'TOURNAMENT_LEVEL' as const,
        standingsMode: 'TOURNAMENT_ROLLUP' as const,
        maleLabel: 'Boys',
        femaleLabel: 'Girls',
    },
    CLASS_SCHOOL: {
        label: 'School Standards & Sections (LKG–12th)',
        competitorScope: 'EVENT_LEVEL' as const,
        standingsMode: 'TOURNAMENT_ROLLUP' as const,
        maleLabel: 'Boys',
        femaleLabel: 'Girls',
    },
};

export const TournamentBuilderView: React.FC<Props> = ({
    externalTournaments,
    selectedTournamentId: propSelectedTournamentId,
    onSelectTournament,
}) => {
    const { data: tournamentsResponse, isLoading: loadingTournaments, refetch: refetchTournaments } = useGetTournaments();
    const fetchedTournaments: any[] = Array.isArray(tournamentsResponse?.data)
        ? (tournamentsResponse?.data as any[])
        : Array.isArray(tournamentsResponse)
        ? (tournamentsResponse as any[])
        : [];

    const tournaments = externalTournaments ?? fetchedTournaments;

    const createTournamentMutation = useCreateTournament();

    const [internalActiveId, setInternalActiveId] = useState<number | null>(null);
    const activeTournamentId = propSelectedTournamentId !== undefined ? propSelectedTournamentId : internalActiveId;

    const setActiveTournamentId = (id: number | null) => {
        if (onSelectTournament) {
            onSelectTournament(id);
        } else {
            setInternalActiveId(id);
        }
    };

    const [subTab, setSubTab] = useState<'DIVISIONS' | 'EVENTS' | 'COMPETITORS' | 'SCHEDULE'>('EVENTS');

    // Create Tournament Form State
    const [presetKey, setPresetKey] = useState<keyof typeof PRESETS>('CLASS_SCHOOL');
    const [name, setName] = useState('');
    const [competitorScope, setCompetitorScope] = useState<'TOURNAMENT_LEVEL' | 'EVENT_LEVEL'>('EVENT_LEVEL');
    const [standingsMode, setStandingsMode] = useState<'PER_EVENT' | 'TOURNAMENT_ROLLUP'>('TOURNAMENT_ROLLUP');
    const [maleLabel, setMaleLabel] = useState('Boys');
    const [femaleLabel, setFemaleLabel] = useState('Girls');

    useEffect(() => {
        if (tournaments.length > 0 && activeTournamentId === null) {
            setActiveTournamentId(tournaments[0].id);
        }
    }, [tournaments, activeTournamentId]);

    const activeId = activeTournamentId || 0;

    const { data: divisionsRes, refetch: refetchDivisions } = useGetDivisions(activeId, {
        query: { enabled: !!activeId },
    });
    const { data: eventsRes, refetch: refetchEvents } = useGetEvents(activeId, {
        query: { enabled: !!activeId },
    });
    const { data: competitorsRes, refetch: refetchCompetitors } = useGetCompetitors(activeId, {
        query: { enabled: !!activeId },
    });
    const { data: matchesRes, refetch: refetchMatches } = useGetMatches(activeId, {
        query: { enabled: !!activeId },
    });

    const divisions = Array.isArray(divisionsRes?.data) ? (divisionsRes?.data as any[]) : Array.isArray(divisionsRes) ? (divisionsRes as any[]) : [];
    const events = Array.isArray(eventsRes?.data) ? (eventsRes?.data as any[]) : Array.isArray(eventsRes) ? (eventsRes as any[]) : [];
    const competitors = Array.isArray(competitorsRes?.data) ? (competitorsRes?.data as any[]) : Array.isArray(competitorsRes) ? (competitorsRes as any[]) : [];
    const matches = Array.isArray(matchesRes?.data) ? (matchesRes?.data as any[]) : Array.isArray(matchesRes) ? (matchesRes as any[]) : [];

    const handlePresetChange = (key: keyof typeof PRESETS) => {
        setPresetKey(key);
        const p = PRESETS[key];
        setCompetitorScope(p.competitorScope);
        setStandingsMode(p.standingsMode);
        setMaleLabel(p.maleLabel);
        setFemaleLabel(p.femaleLabel);
    };

    const handleCreateTournament = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        createTournamentMutation.mutate(
            {
                data: {
                    title: name.trim(),
                    competitorScope,
                    standingsMode,
                    maleLabel,
                    femaleLabel,
                    isPublic: true,
                },
            },
            {
                onSuccess: (res: any) => {
                    const created = res?.data ?? res;
                    setName('');
                    refetchTournaments();
                    if (created?.id) setActiveTournamentId(created.id);
                },
            }
        );
    };

    const activeTournament = tournaments.find((t) => t.id === activeTournamentId) || null;

    return (
        <div>
            <div style={{ ...styles.card, backgroundColor: '#f8fafc' }}>
                <h4 style={{ margin: '0 0 12px 0' }}>Create Tournament</h4>
                <form onSubmit={handleCreateTournament} style={styles.formGrid}>
                    <div>
                        <label style={styles.label}>Tournament Name</label>
                        <input
                            style={styles.input}
                            placeholder="e.g., IPL 2027, SBHS Annual Meet, HTC Sports"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label style={styles.label}>Starter Structure Preset</label>
                        <select
                            style={styles.input}
                            value={presetKey}
                            onChange={(e) => handlePresetChange(e.target.value as keyof typeof PRESETS)}
                        >
                            {Object.entries(PRESETS).map(([k, val]) => (
                                <option key={k} value={k}>
                                    {val.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label style={styles.label}>Competitor Scope</label>
                        <select
                            style={styles.input}
                            value={competitorScope}
                            onChange={(e) => setCompetitorScope(e.target.value as any)}
                        >
                            <option value="TOURNAMENT_LEVEL">Tournament-Level (IPL Teams / School Houses)</option>
                            <option value="EVENT_LEVEL">Event-Level (Per-Game Teams / Solo Players)</option>
                        </select>
                    </div>
                    <div>
                        <label style={styles.label}>Standings & Points Mode</label>
                        <select
                            style={styles.input}
                            value={standingsMode}
                            onChange={(e) => setStandingsMode(e.target.value as any)}
                        >
                            <option value="PER_EVENT">Per-Event Standings</option>
                            <option value="TOURNAMENT_ROLLUP">Tournament-Wide Roll-Up (Houses / Standards)</option>
                        </select>
                    </div>
                    <div>
                        <label style={styles.label}>Male Category Label</label>
                        <input
                            style={styles.input}
                            value={maleLabel}
                            onChange={(e) => setMaleLabel(e.target.value)}
                            placeholder="Men or Boys"
                        />
                    </div>
                    <div>
                        <label style={styles.label}>Female Category Label</label>
                        <input
                            style={styles.input}
                            value={femaleLabel}
                            onChange={(e) => setFemaleLabel(e.target.value)}
                            placeholder="Women or Girls"
                        />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                        <button
                            type="submit"
                            style={styles.primaryBtn}
                            disabled={createTournamentMutation.isPending}
                        >
                            {createTournamentMutation.isPending ? 'Creating...' : '+ Create Tournament'}
                        </button>
                    </div>
                </form>
            </div>

            {loadingTournaments && <p style={styles.sectionSub}>Loading tournaments...</p>}

            {tournaments.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                        {tournaments.map((t) => (
                            <button
                                key={t.id}
                                style={t.id === activeTournamentId ? styles.primaryBtn : styles.secondaryBtn}
                                onClick={() => setActiveTournamentId(t.id)}
                            >
                                {t.name || t.title} ({t.maleLabel || 'Men'}/{t.femaleLabel || 'Women'})
                            </button>
                        ))}
                    </div>

                    {activeTournament && (
                        <div>
                            <div
                                style={{
                                    display: 'flex',
                                    gap: '8px',
                                    borderBottom: '1px solid #e2e8f0',
                                    paddingBottom: '12px',
                                    marginBottom: '20px',
                                    flexWrap: 'wrap',
                                }}
                            >
                                <button
                                    style={subTab === 'DIVISIONS' ? styles.primaryBtn : styles.secondaryBtn}
                                    onClick={() => setSubTab('DIVISIONS')}
                                >
                                    1. Divisions ({divisions?.length})
                                </button>
                                <button
                                    style={subTab === 'EVENTS' ? styles.primaryBtn : styles.secondaryBtn}
                                    onClick={() => setSubTab('EVENTS')}
                                >
                                    2. Games & Events ({events?.length})
                                </button>
                                <button
                                    style={subTab === 'COMPETITORS' ? styles.primaryBtn : styles.secondaryBtn}
                                    onClick={() => setSubTab('COMPETITORS')}
                                >
                                    3. Teams / Players ({competitors?.length})
                                </button>
                                <button
                                    style={subTab === 'SCHEDULE' ? styles.primaryBtn : styles.secondaryBtn}
                                    onClick={() => setSubTab('SCHEDULE')}
                                >
                                    4. Match Schedule & Standings ({matches?.length})
                                </button>
                            </div>

                            {subTab === 'DIVISIONS' && (
                                <DivisionTreeManager
                                    tournamentId={activeTournament.id}
                                    divisions={divisions}
                                    onChanged={refetchDivisions}
                                />
                            )}

                            {subTab === 'EVENTS' && (
                                <EventTemplateBuilder
                                    tournament={activeTournament}
                                    divisions={divisions}
                                    events={events}
                                    onChanged={refetchEvents}
                                />
                            )}

                            {subTab === 'COMPETITORS' && (
                                <CompetitorManager
                                    tournament={activeTournament}
                                    divisions={divisions}
                                    events={events}
                                    competitors={competitors}
                                    onChanged={refetchCompetitors}
                                />
                            )}

                            {subTab === 'SCHEDULE' && (
                                <MatchScheduleManager
                                    tournament={activeTournament}
                                    events={events}
                                    competitors={competitors}
                                    matches={matches}
                                    onChanged={refetchMatches}
                                />
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
