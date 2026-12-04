import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCreateTournament } from '@saas/api-client';
import { useAuth } from '../../context/AuthContext';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

type GenderPresetKey = 'MEN_WOMEN' | 'BOYS_GIRLS' | 'CUSTOM';
type GameModeKey = 'SINGLE_GAME' | 'MULTI_GAME';

const GENDER_OPTIONS: {
    key: GenderPresetKey;
    title: string;
    subtitle: string;
    male: string;
    female: string;
}[] = [
        {
            key: 'MEN_WOMEN',
            title: 'Men / Women',
            subtitle: 'Standard adult, club, or corporate divisions',
            male: 'Men',
            female: 'Women',
        },
        {
            key: 'BOYS_GIRLS',
            title: 'Boys / Girls',
            subtitle: 'School, junior, or academy brackets',
            male: 'Boys',
            female: 'Girls',
        },
        {
            key: 'CUSTOM',
            title: 'Custom Labels',
            subtitle: 'Enter your own category labels',
            male: '',
            female: '',
        },
    ];

const GAME_MODE_OPTIONS: {
    key: GameModeKey;
    badge: string;
    title: string;
    description: string;
    competitorScope: 'TOURNAMENT_LEVEL' | 'EVENT_LEVEL';
    standingsMode: 'PER_EVENT' | 'TOURNAMENT_ROLLUP';
}[] = [
        {
            key: 'SINGLE_GAME',
            badge: 'SINGLE SPORT',
            title: 'Single Game League',
            description:
                'Focused on one sport with tournament-level teams or brackets and per-event standings (e.g., league or knockout).',
            competitorScope: 'TOURNAMENT_LEVEL',
            standingsMode: 'PER_EVENT',
        },
        {
            key: 'MULTI_GAME',
            badge: 'MULTI-SPORT / MEET',
            title: 'Multi-Game Championship',
            description:
                'Multiple games or track/field events with event-level entries and tournament-wide points roll-up.',
            competitorScope: 'EVENT_LEVEL',
            standingsMode: 'TOURNAMENT_ROLLUP',
        },
    ];

export const CreateTournamentPage: React.FC = () => {
    const navigate = useNavigate();
    const { tenantId: urlTenantId } = useParams<{ tenantId: string }>();
    const { selectedTenant, tenantId: authTenantId } = useAuth();
    const createTournamentMutation = useCreateTournament();

    const activeTenantId = selectedTenant?.id ?? (urlTenantId ? Number(urlTenantId) : authTenantId);
    const backToAdminPath = activeTenantId ? `/tenant/${activeTenantId}` : '/organizer';

    const [name, setName] = useState('');
    const [genderPreset, setGenderPreset] = useState<GenderPresetKey>('MEN_WOMEN');
    const [maleLabel, setMaleLabel] = useState('Men');
    const [femaleLabel, setFemaleLabel] = useState('Women');
    const [gameMode, setGameMode] = useState<GameModeKey>('SINGLE_GAME');
    const [isPublic, setIsPublic] = useState(true);

    // Loading state after all required fields are filled before showing the final Submit button
    const [isPreparingSubmit, setIsPreparingSubmit] = useState(false);
    const [isReadyToSubmit, setIsReadyToSubmit] = useState(false);

    const hasName = name.trim().length > 0;
    const hasGenderLabels = maleLabel.trim().length > 0 && femaleLabel.trim().length > 0;
    const isFormComplete = hasName && hasGenderLabels && Boolean(gameMode);

    useEffect(() => {
        if (!isFormComplete) {
            setIsPreparingSubmit(false);
            setIsReadyToSubmit(false);
            return;
        }

        setIsReadyToSubmit(false);
        setIsPreparingSubmit(true);

        const timer = window.setTimeout(() => {
            setIsPreparingSubmit(false);
            setIsReadyToSubmit(true);
        }, 900);

        return () => window.clearTimeout(timer);
    }, [name, maleLabel, femaleLabel, gameMode, isFormComplete]);

    const handleSelectGenderPreset = (key: GenderPresetKey) => {
        setGenderPreset(key);
        const found = GENDER_OPTIONS.find((g) => g.key === key);
        if (found && key !== 'CUSTOM') {
            setMaleLabel(found.male);
            setFemaleLabel(found.female);
        }
    };

    const selectedGameModeConfig =
        GAME_MODE_OPTIONS.find((m) => m.key === gameMode) ?? GAME_MODE_OPTIONS[0];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isReadyToSubmit || !hasName || !hasGenderLabels) return;

        createTournamentMutation.mutate(
            {
                data: {
                    title: name.trim(),
                    maleLabel: maleLabel.trim(),
                    femaleLabel: femaleLabel.trim(),
                    competitorScope: selectedGameModeConfig.competitorScope,
                    standingsMode: selectedGameModeConfig.standingsMode,
                    isPublic,
                },
            },
            {
                onSuccess: (res: any) => {
                    const created = res?.data ?? res;
                    const query = created?.id ? `?tournamentId=${created.id}` : '';
                    navigate(`${backToAdminPath}${query}`, { replace: true });
                },
            }
        );
    };

    const selectableCardStyle = (selected: boolean): React.CSSProperties => ({
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        padding: '16px',
        borderRadius: '10px',
        border: selected ? '2px solid #2563eb' : '1px solid #cbd5e1',
        backgroundColor: selected ? '#eff6ff' : '#ffffff',
        cursor: 'pointer',
        transition: 'border-color 0.15s ease, background-color 0.15s ease',
    });

    return (
        <div style={{ ...styles.container, paddingTop: '28px' }}>
            <div style={styles.sectionHeader}>
                <div>
                    <h1 style={styles.sectionTitle}>Create New Tournament</h1>
                    <p style={styles.sectionSub}>
                        Configure tournament details, category labels, and game format before returning to your workspace.
                    </p>
                </div>
                <button
                    type="button"
                    style={styles.secondaryBtn}
                    onClick={() => navigate(backToAdminPath)}
                >
                    ← Back to Workspace
                </button>
            </div>

            <form onSubmit={handleSubmit}>
                {/* 1. Tournament Name & Visibility */}
                <div style={styles.card}>
                    <h3 style={{ margin: '0 0 12px 0', fontSize: '16px' }}>1. Tournament Details</h3>
                    <div style={styles.formGrid}>
                        <div>
                            <label style={styles.label}>Tournament Name *</label>
                            <input
                                style={styles.input}
                                placeholder="e.g., Summer Cup 2027, Annual Sports Meet"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label style={styles.label}>Scoreboard Visibility</label>
                            <select
                                style={styles.input}
                                value={isPublic ? 'PUBLIC' : 'PRIVATE'}
                                onChange={(e) => setIsPublic(e.target.value === 'PUBLIC')}
                            >
                                <option value="PUBLIC">Public (Visible on home scoreboard)</option>
                                <option value="PRIVATE">Private (Internal workspace only)</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* 2. Male / Female Label Radio Grid */}
                <div style={styles.card}>
                    <h3 style={{ margin: '0 0 4px 0', fontSize: '16px' }}>2. Category Labels</h3>
                    <p style={{ ...styles.sectionSub, marginBottom: '16px' }}>
                        Choose how male and female categories are labeled across divisions and events.
                    </p>

                    <div style={styles.grid}>
                        {GENDER_OPTIONS.map((opt) => {
                            const checked = genderPreset === opt.key;
                            return (
                                <label
                                    key={opt.key}
                                    style={selectableCardStyle(checked)}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <input
                                            type="radio"
                                            name="genderPreset"
                                            checked={checked}
                                            onChange={() => handleSelectGenderPreset(opt.key)}
                                        />
                                        <span style={{ fontWeight: 700, fontSize: '15px' }}>
                                            {opt.title}
                                        </span>
                                    </div>
                                    <span style={{ fontSize: '13px', color: '#475569' }}>
                                        {opt.subtitle}
                                    </span>
                                </label>
                            );
                        })}
                    </div>

                    <div style={styles.formGrid}>
                        <div>
                            <label style={styles.label}>Male Category Label *</label>
                            <input
                                style={styles.input}
                                value={maleLabel}
                                onChange={(e) => {
                                    setMaleLabel(e.target.value);
                                    if (genderPreset !== 'CUSTOM') setGenderPreset('CUSTOM');
                                }}
                                placeholder="e.g., Men or Boys"
                                required
                            />
                        </div>
                        <div>
                            <label style={styles.label}>Female Category Label *</label>
                            <input
                                style={styles.input}
                                value={femaleLabel}
                                onChange={(e) => {
                                    setFemaleLabel(e.target.value);
                                    if (genderPreset !== 'CUSTOM') setGenderPreset('CUSTOM');
                                }}
                                placeholder="e.g., Women or Girls"
                                required
                            />
                        </div>
                    </div>
                </div>

                {/* 3. Single Game vs Multi-Game Radio Grid */}
                <div style={styles.card}>
                    <h3 style={{ margin: '0 0 4px 0', fontSize: '16px' }}>3. Tournament Format</h3>
                    <p style={{ ...styles.sectionSub, marginBottom: '16px' }}>
                        Select whether this tournament runs a single game or multiple games.
                    </p>

                    <div style={styles.grid}>
                        {GAME_MODE_OPTIONS.map((mode) => {
                            const checked = gameMode === mode.key;
                            return (
                                <label
                                    key={mode.key}
                                    style={selectableCardStyle(checked)}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <input
                                                type="radio"
                                                name="gameMode"
                                                checked={checked}
                                                onChange={() => setGameMode(mode.key)}
                                            />
                                            <span style={{ fontWeight: 700, fontSize: '16px' }}>
                                                {mode.title}
                                            </span>
                                        </div>
                                        <span style={styles.tierBadge}>{mode.badge}</span>
                                    </div>
                                    <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
                                        {mode.description}
                                    </p>
                                </label>
                            );
                        })}
                    </div>
                </div>

                {/* 4. Preparation Loader -> Final Submit Button */}
                <div style={styles.card}>
                    {!isFormComplete && (
                        <p style={{ ...styles.sectionSub, margin: 0 }}>
                            Enter a tournament name and category labels to prepare your tournament setup.
                        </p>
                    )}

                    {isPreparingSubmit && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span
                                style={{
                                    width: '18px',
                                    height: '18px',
                                    border: '2px solid #2563eb',
                                    borderTopColor: 'transparent',
                                    borderRadius: '50%',
                                    display: 'inline-block',
                                    animation: 'saas-spin 0.8s linear infinite',
                                }}
                            />
                            <span style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>
                                Preparing tournament configuration...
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
                                gap: '16px',
                            }}
                        >
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '15px' }}>
                                    Ready: {name.trim()}
                                </div>
                                <div style={styles.sectionSub}>
                                    {selectedGameModeConfig.title} • Labels: {maleLabel.trim()} / {femaleLabel.trim()}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                <button
                                    type="button"
                                    style={styles.secondaryBtn}
                                    onClick={() => navigate(backToAdminPath)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    style={styles.primaryBtn}
                                    disabled={createTournamentMutation.isPending}
                                >
                                    {createTournamentMutation.isPending
                                        ? 'Creating Tournament...'
                                        : 'Submit & Return to Admin'}
                                </button>
                            </div>
                        </div>
                    )}

                    {createTournamentMutation.isError && (
                        <p style={{ color: '#dc2626', fontSize: '13px', marginTop: '10px', marginBottom: 0 }}>
                            Could not create tournament. Please check your connection and try again.
                        </p>
                    )}
                </div>
            </form>
        </div>
    );
};