import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
    useCreateEvent,
    useGetDivisions,
    useGetEvents,
    useGetTournaments,
} from '@saas/api-client';
import { formatGenderLabel, GenderCategory } from '../../utils/categoryLabels';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

const SPORT_TEMPLATES = [
    {
        key: 'CRICKET',
        title: 'Cricket',
        badge: 'TEAM • 11 + 4',
        subtitle: '11 playing squad + 4 substitutes',
        defaultTitle: 'Cricket',
        participationType: 'TEAM' as const,
        squadSize: 11,
        substituteLimit: 4,
    },
    {
        key: 'INDOOR_CRICKET',
        title: 'Indoor Cricket',
        badge: 'TEAM • 6 + 2',
        subtitle: '6 playing squad + 2 substitutes',
        defaultTitle: 'Indoor Cricket',
        participationType: 'TEAM' as const,
        squadSize: 6,
        substituteLimit: 2,
    },
    {
        key: 'KABADDI',
        title: 'Kabaddi',
        badge: 'TEAM • 7 + 5',
        subtitle: '7 playing squad + 5 substitutes',
        defaultTitle: 'Kabaddi',
        participationType: 'TEAM' as const,
        squadSize: 7,
        substituteLimit: 5,
    },
    {
        key: 'CHESS',
        title: 'Chess',
        badge: 'SOLO',
        subtitle: '1v1 individual board match',
        defaultTitle: 'Chess',
        participationType: 'SOLO' as const,
        squadSize: 1,
        substituteLimit: 0,
    },
    {
        key: 'RUNNING_RACE',
        title: 'Running Race',
        badge: 'SOLO',
        subtitle: 'Individual track sprint or distance event',
        defaultTitle: 'Running Race',
        participationType: 'SOLO' as const,
        squadSize: 1,
        substituteLimit: 0,
    },
    {
        key: 'CUSTOM',
        title: 'Custom Game',
        badge: 'CUSTOM',
        subtitle: 'Configure custom sport name & squad size',
        defaultTitle: '',
        participationType: 'TEAM' as const,
        squadSize: 5,
        substituteLimit: 2,
    },
] as const;

type SportTemplateKey = (typeof SPORT_TEMPLATES)[number]['key'];

export const CreateGamePage: React.FC = () => {
    const navigate = useNavigate();
    const { tournamentId: paramTournamentId } = useParams<{ tournamentId: string }>();
    const [searchParams] = useSearchParams();
    const tenantIdParam = searchParams.get('tenantId');

    const tournamentId = Number(paramTournamentId) || 0;
    const backToWorkspaceUrl = tenantIdParam
        ? `/tenant/${tenantIdParam}?tournamentId=${tournamentId}`
        : '/organizer';

    const { data: tournamentsRes } = useGetTournaments();
    const tournaments: any[] = Array.isArray(tournamentsRes?.data)
        ? (tournamentsRes?.data as any[])
        : Array.isArray(tournamentsRes)
            ? (tournamentsRes as any[])
            : [];
    const tournament = tournaments.find((t) => Number(t.id) === tournamentId) || {
        id: tournamentId,
        maleLabel: 'Men',
        femaleLabel: 'Women',
    };

    const { data: divisionsRes } = useGetDivisions(tournamentId, {
        query: { enabled: Boolean(tournamentId) },
    });
    const divisions: any[] = Array.isArray(divisionsRes?.data)
        ? (divisionsRes?.data as any[])
        : Array.isArray(divisionsRes)
            ? (divisionsRes as any[])
            : [];

    const { data: eventsRes } = useGetEvents(tournamentId, {
        query: { enabled: Boolean(tournamentId) },
    });
    const existingEvents: any[] = Array.isArray(eventsRes?.data)
        ? (eventsRes?.data as any[])
        : Array.isArray(eventsRes)
            ? (eventsRes as any[])
            : [];

    const isSingleGameTournament =
        tournament?.competitorScope === 'TOURNAMENT_LEVEL' &&
        tournament?.standingsMode === 'PER_EVENT';
    const singleGameLimitReached = isSingleGameTournament && existingEvents.length >= 1;

    const [templateKey, setTemplateKey] = useState<SportTemplateKey>('CRICKET');
    const [title, setTitle] = useState('Cricket');
    const [participationType, setParticipationType] = useState<'TEAM' | 'SOLO'>('TEAM');
    const [genderCategory, setGenderCategory] = useState<GenderCategory>('OPEN');
    const [squadSize, setSquadSize] = useState(11);
    const [substituteLimit, setSubstituteLimit] = useState(4);
    const [divisionId, setDivisionId] = useState('');

    // Loading state once form is filled before showing Submit button
    const [isPreparing, setIsPreparing] = useState(false);
    const [isReadyToSubmit, setIsReadyToSubmit] = useState(false);

    const createEventMutation = useCreateEvent();

    const isFormFilled =
        !singleGameLimitReached &&
        title.trim().length > 0 &&
        (participationType === 'SOLO' || Number(squadSize) >= 1);

    useEffect(() => {
        if (!isFormFilled) {
            setIsPreparing(false);
            setIsReadyToSubmit(false);
            return;
        }

        setIsReadyToSubmit(false);
        setIsPreparing(true);

        const timer = window.setTimeout(() => {
            setIsPreparing(false);
            setIsReadyToSubmit(true);
        }, 800);

        return () => window.clearTimeout(timer);
    }, [title, participationType, genderCategory, squadSize, substituteLimit, divisionId, isFormFilled]);

    const handleTemplateSelect = (key: SportTemplateKey) => {
        setTemplateKey(key);
        const tpl = SPORT_TEMPLATES.find((t) => t.key === key);
        if (!tpl) return;
        if (tpl.defaultTitle) setTitle(tpl.defaultTitle);
        setParticipationType(tpl.participationType);
        setSquadSize(tpl.squadSize);
        setSubstituteLimit(tpl.substituteLimit);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isReadyToSubmit || !isFormFilled || !tournamentId) return;

        createEventMutation.mutate(
            {
                tournamentId,
                data: {
                    title: title.trim(),
                    participationType: participationType as any,
                    genderCategory: genderCategory as any,
                    squadSize: participationType === 'SOLO' ? 1 : Number(squadSize),
                    substituteLimit: participationType === 'SOLO' ? 0 : Number(substituteLimit),
                    winPoints: 2,
                    divisionId: divisionId ? Number(divisionId) : undefined,
                },
            },
            {
                onSuccess: () => {
                    navigate(backToWorkspaceUrl, { replace: true });
                },
                onError: (err: any) => {
                    alert(err?.response?.data || err?.message || 'Failed to create game');
                },
            }
        );
    };

    const optionCardStyle = (selected: boolean): React.CSSProperties => ({
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        padding: '14px 16px',
        borderRadius: '10px',
        border: selected ? '2px solid #2563eb' : '1px solid #cbd5e1',
        backgroundColor: selected ? '#eff6ff' : '#ffffff',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'border-color 0.15s ease, background-color 0.15s ease',
    });

    const categoryOptions: { key: GenderCategory; title: string; subtitle: string }[] = [
        { key: 'OPEN', title: 'Open (All)', subtitle: 'Any participant or combined pool' },
        {
            key: 'MALE',
            title: formatGenderLabel('MALE', tournament),
            subtitle: `${tournament.maleLabel || 'Men'} category only`,
        },
        {
            key: 'FEMALE',
            title: formatGenderLabel('FEMALE', tournament),
            subtitle: `${tournament.femaleLabel || 'Women'} category only`,
        },
        { key: 'MIXED', title: 'Mixed', subtitle: 'Combined male & female teams/pairs' },
    ];

    return (
        <div style={{ ...styles.container, paddingTop: '28px' }}>
            <div style={styles.sectionHeader}>
                <div>
                    <h1 style={styles.sectionTitle}>Add New Game to Tournament</h1>
                    <p style={styles.sectionSub}>
                        Tournament:{' '}
                        <strong>{tournament.title || tournament.name || `#${tournamentId}`}</strong>
                    </p>
                </div>
                <button
                    type="button"
                    style={styles.secondaryBtn}
                    onClick={() => navigate(backToWorkspaceUrl)}
                >
                    ← Back to Tournament
                </button>
            </div>

            {singleGameLimitReached ? (
                <div style={styles.card}>
                    <h3 style={{ margin: '0 0 8px 0' }}>Single-Game Limit Reached</h3>
                    <p style={styles.sectionSub}>
                        This tournament is configured as a single-game tournament and already has{' '}
                        <strong>{existingEvents[0]?.title}</strong>. Only one game is allowed.
                    </p>
                </div>
            ) : (
                <form onSubmit={handleSubmit}>
                    {/* 1. Choose Game Template Buttons */}
                    <div style={styles.card}>
                        <h3 style={{ margin: '0 0 4px 0', fontSize: '16px' }}>1. Choose Sport / Game</h3>
                        <p style={{ ...styles.sectionSub, marginBottom: '16px' }}>
                            Tap a preset sport to pre-fill rules or pick Custom Game.
                        </p>

                        <div style={styles.grid}>
                            {SPORT_TEMPLATES.map((tpl) => {
                                const selected = templateKey === tpl.key;
                                return (
                                    <button
                                        key={tpl.key}
                                        type="button"
                                        style={optionCardStyle(selected)}
                                        onClick={() => handleTemplateSelect(tpl.key)}
                                    >
                                        <div
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                gap: '8px',
                                                width: '100%',
                                            }}
                                        >
                                            <span style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>
                                                {tpl.title}
                                            </span>
                                            <span style={styles.tierBadge}>{tpl.badge}</span>
                                        </div>
                                        <span style={{ fontSize: '13px', color: '#475569' }}>
                                            {tpl.subtitle}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div style={{ marginTop: '16px' }}>
                            <label style={styles.label}>Game / Event Title *</label>
                            <input
                                style={styles.input}
                                placeholder="e.g., Cricket, 100m Sprint, Chess"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* 2. Format Buttons (Team vs Solo) */}
                    <div style={styles.card}>
                        <h3 style={{ margin: '0 0 4px 0', fontSize: '16px' }}>2. Participation Format</h3>
                        <p style={{ ...styles.sectionSub, marginBottom: '16px' }}>
                            Choose whether competitors enter as squads or individual players.
                        </p>

                        <div style={styles.grid}>
                            <button
                                type="button"
                                style={optionCardStyle(participationType === 'TEAM')}
                                onClick={() => setParticipationType('TEAM')}
                            >
                                <span style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>
                                    Team Event
                                </span>
                                <span style={{ fontSize: '13px', color: '#475569' }}>
                                    Multi-player squads with playing XI/lineup and substitutes
                                </span>
                            </button>

                            <button
                                type="button"
                                style={optionCardStyle(participationType === 'SOLO')}
                                onClick={() => setParticipationType('SOLO')}
                            >
                                <span style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>
                                    Solo Event
                                </span>
                                <span style={{ fontSize: '13px', color: '#475569' }}>
                                    Individual athletes or players competing head-to-head
                                </span>
                            </button>
                        </div>

                        {participationType === 'TEAM' && (
                            <div style={styles.formGrid}>
                                <div>
                                    <label style={styles.label}>Playing Squad Size</label>
                                    <input
                                        type="number"
                                        min={1}
                                        style={styles.input}
                                        value={squadSize}
                                        onChange={(e) => setSquadSize(Number(e.target.value))}
                                    />
                                </div>
                                <div>
                                    <label style={styles.label}>Substitutes Allowed</label>
                                    <input
                                        type="number"
                                        min={0}
                                        style={styles.input}
                                        value={substituteLimit}
                                        onChange={(e) => setSubstituteLimit(Number(e.target.value))}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 3. Category Buttons */}
                    <div style={styles.card}>
                        <h3 style={{ margin: '0 0 4px 0', fontSize: '16px' }}>3. Category & Division</h3>
                        <p style={{ ...styles.sectionSub, marginBottom: '16px' }}>
                            Select participant category ({tournament.maleLabel || 'Men'} /{' '}
                            {tournament.femaleLabel || 'Women'}).
                        </p>

                        <div style={styles.grid}>
                            {categoryOptions.map((cat) => (
                                <button
                                    key={cat.key}
                                    type="button"
                                    style={optionCardStyle(genderCategory === cat.key)}
                                    onClick={() => setGenderCategory(cat.key)}
                                >
                                    <span style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>
                                        {cat.title}
                                    </span>
                                    <span style={{ fontSize: '13px', color: '#475569' }}>
                                        {cat.subtitle}
                                    </span>
                                </button>
                            ))}
                        </div>

                        {divisions.length > 0 && (
                            <div style={{ marginTop: '16px' }}>
                                <label style={styles.label}>Division Scope (Optional)</label>
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                                    <button
                                        type="button"
                                        style={divisionId === '' ? styles.primaryBtn : styles.secondaryBtn}
                                        onClick={() => setDivisionId('')}
                                    >
                                        Whole Tournament
                                    </button>
                                    {divisions.map((d) => (
                                        <button
                                            key={d.id}
                                            type="button"
                                            style={
                                                divisionId === String(d.id)
                                                    ? styles.primaryBtn
                                                    : styles.secondaryBtn
                                            }
                                            onClick={() => setDivisionId(String(d.id))}
                                        >
                                            {d.parent ? `${d.parent.name} → ${d.name}` : d.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 4. Preparation Loader -> Final Submit Button */}
                    <div style={styles.card}>
                        {!isFormFilled && (
                            <p style={{ ...styles.sectionSub, margin: 0 }}>
                                Fill in the game title and format details to prepare the game.
                            </p>
                        )}

                        {isPreparing && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span
                                    style={{
                                        width: '16px',
                                        height: '16px',
                                        border: '2px solid #2563eb',
                                        borderTopColor: 'transparent',
                                        borderRadius: '50%',
                                        display: 'inline-block',
                                        animation: 'saas-spin 0.8s linear infinite',
                                    }}
                                />
                                <span style={{ fontSize: '14px', fontWeight: 600 }}>
                                    Preparing game configuration...
                                </span>
                            </div>
                        )}

                        {isReadyToSubmit && (
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    flexWrap: 'wrap',
                                    gap: '12px',
                                }}
                            >
                                <div>
                                    <strong>{title.trim()}</strong> • {participationType} •{' '}
                                    {formatGenderLabel(genderCategory, tournament)}
                                </div>
                                <button
                                    type="submit"
                                    style={styles.primaryBtn}
                                    disabled={createEventMutation.isPending}
                                >
                                    {createEventMutation.isPending
                                        ? 'Saving Game...'
                                        : 'Submit & Return to Tournament'}
                                </button>
                            </div>
                        )}
                    </div>
                </form>
            )}
        </div>
    );
};