import React, { useState } from 'react';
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

const SPORT_TEMPLATES = {
    CRICKET: { label: 'Cricket (11 Players + 4 Subs)', title: 'Cricket', participationType: 'TEAM' as const, squadSize: 11, substituteLimit: 4 },
    INDOOR_CRICKET: { label: 'Indoor Cricket (6 Players + 2 Subs)', title: 'Indoor Cricket', participationType: 'TEAM' as const, squadSize: 6, substituteLimit: 2 },
    KABADDI: { label: 'Kabaddi (7 Players + 5 Subs)', title: 'Kabaddi', participationType: 'TEAM' as const, squadSize: 7, substituteLimit: 5 },
    CHESS: { label: 'Chess (Solo)', title: 'Chess', participationType: 'SOLO' as const, squadSize: 1, substituteLimit: 0 },
    RUNNING_RACE: { label: 'Running Race (Solo)', title: 'Running Race', participationType: 'SOLO' as const, squadSize: 1, substituteLimit: 0 },
    LONG_JUMP: { label: 'Long Jump (Solo)', title: 'Long Jump', participationType: 'SOLO' as const, squadSize: 1, substituteLimit: 0 },
    SHOT_PUT: { label: 'Shot Put (Solo)', title: 'Shot Put', participationType: 'SOLO' as const, squadSize: 1, substituteLimit: 0 },
    CUSTOM: { label: 'Custom Game Template...', title: '', participationType: 'TEAM' as const, squadSize: 5, substituteLimit: 2 },
};

export const EventTemplateBuilder: React.FC<Props> = ({ tournament, divisions, events, onChanged }) => {
    const [templateKey, setTemplateKey] = useState<keyof typeof SPORT_TEMPLATES>('CRICKET');
    const [title, setTitle] = useState('Cricket');
    const [participationType, setParticipationType] = useState<'TEAM' | 'SOLO'>('TEAM');
    const [genderCategory, setGenderCategory] = useState<GenderCategory>('OPEN');
    const [squadSize, setSquadSize] = useState(11);
    const [substituteLimit, setSubstituteLimit] = useState(4);
    const [divisionId, setDivisionId] = useState('');
    const [cloneToDirectChildren, setCloneToDirectChildren] = useState(false);

    const createEventMutation = useCreateEvent();

    const handleTemplateSelect = (key: keyof typeof SPORT_TEMPLATES) => {
        setTemplateKey(key);
        const tpl = SPORT_TEMPLATES[key];
        if (tpl.title) setTitle(tpl.title);
        setParticipationType(tpl.participationType);
        setSquadSize(tpl.squadSize);
        setSubstituteLimit(tpl.substituteLimit);
    };

    const handleCreateEvent = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;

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
                    cloneToDirectChildren: Boolean(divisionId) && cloneToDirectChildren,
                },
            },
            {
                onSuccess: () => {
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
            <form onSubmit={handleCreateEvent} style={styles.formGrid}>
                <div>
                    <label style={styles.label}>Game Template</label>
                    <select
                        style={styles.input}
                        value={templateKey}
                        onChange={(e) => handleTemplateSelect(e.target.value as keyof typeof SPORT_TEMPLATES)}
                    >
                        {Object.entries(SPORT_TEMPLATES).map(([k, v]) => (
                            <option key={k} value={k}>{v.label}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label style={styles.label}>Event / Game Title</label>
                    <input
                        style={styles.input}
                        placeholder="e.g., 6th Std Cricket or 100m Sprint"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />
                </div>
                <div>
                    <label style={styles.label}>Format</label>
                    <select
                        style={styles.input}
                        value={participationType}
                        onChange={(e) => setParticipationType(e.target.value as 'TEAM' | 'SOLO')}
                    >
                        <option value="TEAM">Team Event</option>
                        <option value="SOLO">Solo Event</option>
                    </select>
                </div>
                <div>
                    <label style={styles.label}>Category ({tournament.maleLabel || 'Men'} / {tournament.femaleLabel || 'Women'})</label>
                    <select
                        style={styles.input}
                        value={genderCategory}
                        onChange={(e) => setGenderCategory(e.target.value as GenderCategory)}
                    >
                        <option value="OPEN">Open (All)</option>
                        <option value="MALE">{formatGenderLabel('MALE', tournament)}</option>
                        <option value="FEMALE">{formatGenderLabel('FEMALE', tournament)}</option>
                        <option value="MIXED">Mixed</option>
                    </select>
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

                <div>
                    <label style={styles.label}>Attach to Division (Optional)</label>
                    <select style={styles.input} value={divisionId} onChange={(e) => setDivisionId(e.target.value)}>
                        <option value="">Whole Tournament</option>
                        {divisions.map((d) => (
                            <option key={d.id} value={d.id}>
                                {d.parent ? `${d.parent.name} → ${d.name}` : d.name}
                            </option>
                        ))}
                    </select>
                </div>

                {divisionId && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '22px' }}>
                        <input
                            id="cloneChildren"
                            type="checkbox"
                            checked={cloneToDirectChildren}
                            onChange={(e) => setCloneToDirectChildren(e.target.checked)}
                        />
                        <label htmlFor="cloneChildren" style={{ fontSize: '13px', color: '#334155' }}>
                            Clone separately into all child sections (e.g., Sec A, B, C)
                        </label>
                    </div>
                )}

                <div style={{ gridColumn: '1 / -1' }}>
                    <button
                        type="submit"
                        style={styles.primaryBtn}
                        disabled={createEventMutation.isPending}
                    >
                        {createEventMutation.isPending ? 'Adding...' : '+ Add Game / Event'}
                    </button>
                </div>
            </form>

            <div style={{ marginTop: '20px' }}>
                {events.map((ev) => (
                    <div key={ev.id} style={styles.listRow}>
                        <div>
                            <strong>{ev.title}</strong>{' '}
                            <span style={styles.tierBadge}>{ev.participationType}</span>{' '}
                            <span style={styles.tierBadge}>{formatGenderLabel(ev.genderCategory, tournament)}</span>
                            {ev.participationType === 'TEAM' && (
                                <span style={{ marginLeft: '8px', color: '#64748b' }}>
                                    ({ev.squadSize} players + {ev.substituteLimit} subs)
                                </span>
                            )}
                            {ev.division && (
                                <span style={{ marginLeft: '8px', color: '#2563eb' }}>
                                    • Scope: {ev.division.parent ? `${ev.division.parent.name} → ${ev.division.name}` : ev.division.name}
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
