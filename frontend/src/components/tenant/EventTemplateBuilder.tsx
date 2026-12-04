import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCreateEvent } from '@saas/api-client';
import { formatGenderLabel, GenderCategory } from '../../utils/categoryLabels';
import { TournamentDTO } from './TournamentBuilderView';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

interface Props {
    tournament: TournamentDTO;
    divisions: any[];
    events: any[];
    onChanged: () => void;
}

const SPORT_TEMPLATES = [
    { key: 'CRICKET', label: 'Cricket', title: 'Cricket', participationType: 'TEAM' as const, squadSize: 11, substituteLimit: 4 },
    { key: 'INDOOR_CRICKET', label: 'Indoor Cricket', title: 'Indoor Cricket', participationType: 'TEAM' as const, squadSize: 6, substituteLimit: 2 },
    { key: 'KABADDI', label: 'Kabaddi', title: 'Kabaddi', participationType: 'TEAM' as const, squadSize: 7, substituteLimit: 5 },
    { key: 'CHESS', label: 'Chess', title: 'Chess', participationType: 'SOLO' as const, squadSize: 1, substituteLimit: 0 },
    { key: 'RUNNING_RACE', label: 'Running Race', title: 'Running Race', participationType: 'SOLO' as const, squadSize: 1, substituteLimit: 0 },
    { key: 'CUSTOM', label: 'Custom', title: '', participationType: 'TEAM' as const, squadSize: 5, substituteLimit: 2 },
] as const;

type SportTemplateKey = (typeof SPORT_TEMPLATES)[number]['key'];

export const EventTemplateBuilder: React.FC<Props> = ({ tournament, divisions, events, onChanged }) => {
    const navigate = useNavigate();
    const { tenantId } = useParams<{ tenantId: string }>();

    const isSingleGameTournament =
        tournament?.competitorScope === 'TOURNAMENT_LEVEL' &&
        tournament?.standingsMode === 'PER_EVENT';
    const canAddSingleGame = isSingleGameTournament && events.length === 0;
    const singleGameLocked = isSingleGameTournament && events.length >= 1;

    const [templateKey, setTemplateKey] = useState<SportTemplateKey>('CRICKET');
    const [title, setTitle] = useState('Cricket');
    const [participationType, setParticipationType] = useState<'TEAM' | 'SOLO'>('TEAM');
    const [genderCategory, setGenderCategory] = useState<GenderCategory>('OPEN');
    const [squadSize, setSquadSize] = useState(11);
    const [substituteLimit, setSubstituteLimit] = useState(4);
    const [divisionId, setDivisionId] = useState('');

    const createEventMutation = useCreateEvent();

    const handleTemplateSelect = (key: SportTemplateKey) => {
        setTemplateKey(key);
        const tpl = SPORT_TEMPLATES.find((t) => t.key === key);
        if (!tpl) return;
        if (tpl.title) setTitle(tpl.title);
        setParticipationType(tpl.participationType);
        setSquadSize(tpl.squadSize);
        setSubstituteLimit(tpl.substituteLimit);
    };

    const handleCreateSingleGame = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !canAddSingleGame) return;

        createEventMutation.mutate(
            {
                tournamentId: tournament.id,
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
                    onChanged();
                },
                onError: (err: any) => {
                    alert(err?.response?.data || err?.message);
                },
            }
        );
    };

    const handleOpenNewGamePage = () => {
        const query = tenantId ? `?tenantId=${tenantId}` : '';
        navigate(`/tournaments/${tournament.id}/games/new${query}`);
    };

    const categories: GenderCategory[] = ['OPEN', 'MALE', 'FEMALE', 'MIXED'];

    return (
        <div>
            <div style={styles.sectionHeader}>
                <div>
                    <h4 style={{ margin: 0 }}>Games in Tournament</h4>
                    <p style={styles.sectionSub}>
                        {isSingleGameTournament
                            ? 'Single-game tournament: only 1 game can be added.'
                            : 'Multi-game tournament: add multiple games on a dedicated creation page.'}
                    </p>
                </div>

                {!isSingleGameTournament && (
                    <button
                        type="button"
                        style={styles.primaryBtn}
                        onClick={handleOpenNewGamePage}
                    >
                        + Create Game
                    </button>
                )}
            </div>

            {canAddSingleGame && (
                <form
                    onSubmit={handleCreateSingleGame}
                    style={{ ...styles.card, backgroundColor: '#f8fafc' }}
                >
                    <div style={{ marginBottom: '14px' }}>
                        <label style={styles.label}>Choose Sport Template</label>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            {SPORT_TEMPLATES.map((tpl) => (
                                <button
                                    key={tpl.key}
                                    type="button"
                                    style={templateKey === tpl.key ? styles.primaryBtn : styles.secondaryBtn}
                                    onClick={() => handleTemplateSelect(tpl.key)}
                                >
                                    {tpl.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={styles.formGrid}>
                        <div>
                            <label style={styles.label}>Game Title</label>
                            <input
                                style={styles.input}
                                placeholder="e.g., Cricket, Football"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label style={styles.label}>Format</label>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                <button
                                    type="button"
                                    style={participationType === 'TEAM' ? styles.primaryBtn : styles.secondaryBtn}
                                    onClick={() => setParticipationType('TEAM')}
                                >
                                    Team Event
                                </button>
                                <button
                                    type="button"
                                    style={participationType === 'SOLO' ? styles.primaryBtn : styles.secondaryBtn}
                                    onClick={() => setParticipationType('SOLO')}
                                >
                                    Solo Event
                                </button>
                            </div>
                        </div>

                        <div>
                            <label style={styles.label}>Category</label>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                {categories.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        style={genderCategory === cat ? styles.primaryBtn : styles.secondaryBtn}
                                        onClick={() => setGenderCategory(cat)}
                                    >
                                        {cat === 'OPEN'
                                            ? 'Open'
                                            : cat === 'MIXED'
                                                ? 'Mixed'
                                                : formatGenderLabel(cat, tournament)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {participationType === 'TEAM' && (
                            <>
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
                            </>
                        )}

                        {divisions.length > 0 && (
                            <div style={{ gridColumn: '1 / -1' }}>
                                <label style={styles.label}>Division (Optional)</label>
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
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

                        <div style={{ gridColumn: '1 / -1' }}>
                            <button
                                type="submit"
                                style={styles.primaryBtn}
                                disabled={createEventMutation.isPending}
                            >
                                {createEventMutation.isPending ? 'Adding Game...' : '+ Add Single Game'}
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {singleGameLocked && (
                <p style={{ ...styles.sectionSub, marginBottom: '16px' }}>
                    Single-game limit reached (1/1 game configured).
                </p>
            )}

            <div style={styles.grid}>
                {events.length === 0 ? (
                    <p style={styles.sectionSub}>No games added to this tournament yet.</p>
                ) : (
                    events.map((ev) => (
                        <div key={ev.id} style={styles.gridCard}>
                            <div style={styles.cardTop}>
                                <span style={styles.tierBadge}>{ev.participationType}</span>
                                <span style={styles.tenantIdTag}>
                                    {formatGenderLabel(ev.genderCategory, tournament)}
                                </span>
                            </div>
                            <h4 style={styles.gridCardTitle}>{ev.title}</h4>
                            {ev.participationType === 'TEAM' && (
                                <p style={styles.sectionSub}>
                                    Squad: {ev.squadSize} players • Subs: {ev.substituteLimit}
                                </p>
                            )}
                            {ev.division && (
                                <p style={{ ...styles.gridCardDesc, marginTop: '8px' }}>
                                    Scope:{' '}
                                    {ev.division.parent
                                        ? `${ev.division.parent.name} → ${ev.division.name}`
                                        : ev.division.name}
                                </p>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};