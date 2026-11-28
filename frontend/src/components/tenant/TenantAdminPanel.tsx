import React, { useState, useMemo, useEffect } from 'react';
import {
    useGetTournaments,
    useCreateTournament,
    useDeleteTournament,
    useGetDivisions,
} from '@saas/api-client';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';
import { TournamentBuilderView } from './TournamentBuilderView';

export const TenantAdminTournamentsSection: React.FC = () => {
    const { data: tenantTournaments, refetch: refetchTournaments } = useGetTournaments();
    const createTournamentMutation = useCreateTournament();
    const deleteTournamentMutation = useDeleteTournament();

    const [searchText, setSearchText] = useState('');
    const [appliedSearch, setAppliedSearch] = useState('');
    const [selectedTournamentId, setSelectedTournamentId] = useState<number | null>(null);
    const [selectedDivisionId, setSelectedDivisionId] = useState<number | null>(null);
    const [showBuilder, setShowBuilder] = useState(false);

    // Quick Add Tournament modal/form state from top button
    const [showQuickAdd, setShowQuickAdd] = useState(false);
    const [newName, setNewName] = useState('');
    const [newIsPublic, setNewIsPublic] = useState(true);
    const [newMaleLabel, setNewMaleLabel] = useState('Men');
    const [newFemaleLabel, setNewFemaleLabel] = useState('Women');

    const tournaments: any[] = Array.isArray(tenantTournaments?.data)
        ? (tenantTournaments?.data as any[])
        : Array.isArray(tenantTournaments)
        ? (tenantTournaments as any[])
        : [];

    // Sync URL parameters for tournament & division routing inside tenant workspace
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const tourId = params.get('tournamentId');
        const divId = params.get('divisionId');

        if (tourId) {
            setSelectedTournamentId(Number(tourId));
            setShowBuilder(true);
        }
        if (divId) {
            setSelectedDivisionId(Number(divId));
        }
    }, []);

    const updateUrlParams = (tourId: number | null, divId: number | null) => {
        const params = new URLSearchParams(window.location.search);
        if (tourId) params.set('tournamentId', String(tourId));
        else params.delete('tournamentId');

        if (divId) params.set('divisionId', String(divId));
        else params.delete('divisionId');

        const newUrl = `${window.location.pathname}?${params.toString()}`;
        window.history.pushState({}, '', newUrl);
    };

    const handleSelectTournament = (id: number | null) => {
        setSelectedTournamentId(id);
        setSelectedDivisionId(null);
        setShowBuilder(true);
        updateUrlParams(id, null);
    };

    const handleSelectDivision = (divId: number | null) => {
        setSelectedDivisionId(divId);
        updateUrlParams(selectedTournamentId, divId);
    };

    const filteredTournaments = useMemo(() => {
        const q = appliedSearch.trim().toLowerCase();
        if (!q) return tournaments;
        return tournaments.filter(
            (t) =>
                (t.name || t.title || '').toLowerCase().includes(q) ||
                (t.competitorScope || '').toLowerCase().includes(q)
        );
    }, [tournaments, appliedSearch]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setAppliedSearch(searchText);
    };

    const handleQuickCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newName.trim()) return;
        createTournamentMutation.mutate(
            {
                data: {
                    title: newName.trim(),
                    isPublic: newIsPublic,
                    maleLabel: newMaleLabel,
                    femaleLabel: newFemaleLabel,
                },
            },
            {
                onSuccess: (res: any) => {
                    const created = res?.data ?? res;
                    setNewName('');
                    setShowQuickAdd(false);
                    refetchTournaments();
                    if (created?.id) {
                        handleSelectTournament(created.id);
                    }
                },
            }
        );
    };

    // Fetch divisions of selected tournament to display in grid view
    const activeTournamentId = selectedTournamentId || 0;
    const { data: divisionsRes } = useGetDivisions(activeTournamentId, {
        query: { enabled: !!activeTournamentId },
    });
    const divisions: any[] = Array.isArray(divisionsRes?.data) ? (divisionsRes?.data as any[]) : Array.isArray(divisionsRes) ? (divisionsRes as any[]) : [];

    return (
        <div style={{ marginBottom: '28px' }}>
            {/* Top Bar: Title + Search Input & Search Button + Add Tournament Button */}
            <div style={styles.sectionHeader}>
                <h4 style={{ margin: 0 }}>Tournaments & Divisions Workspace</h4>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '6px' }}>
                        <input
                            type="search"
                            placeholder="Search tournaments..."
                            value={searchText}
                            onChange={(e) => {
                                setSearchText(e.target.value);
                                if (e.target.value === '') setAppliedSearch('');
                            }}
                            style={{ ...styles.input, width: '210px', padding: '8px 10px' }}
                        />
                        <button type="submit" style={styles.secondaryBtn}>
                            Search
                        </button>
                    </form>

                    <button
                        type="button"
                        style={styles.primaryBtn}
                        onClick={() => setShowQuickAdd((prev) => !prev)}
                    >
                        + Add Tournament
                    </button>
                </div>
            </div>

            {/* Collapsible Top Add Tournament Form */}
            {showQuickAdd && (
                <form
                    onSubmit={handleQuickCreate}
                    style={{
                        ...styles.card,
                        backgroundColor: '#f8fafc',
                        marginBottom: '18px',
                    }}
                >
                    <div style={styles.formGrid}>
                        <div>
                            <label style={styles.label}>Tournament Name</label>
                            <input
                                style={styles.input}
                                placeholder="e.g., IPL 2027, SBHS Sports Meet"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label style={styles.label}>Visibility</label>
                            <select
                                style={styles.input}
                                value={newIsPublic ? 'PUBLIC' : 'PRIVATE'}
                                onChange={(e) => setNewIsPublic(e.target.value === 'PUBLIC')}
                            >
                                <option value="PUBLIC">Public</option>
                                <option value="PRIVATE">Private</option>
                            </select>
                        </div>
                        <div>
                            <label style={styles.label}>Male Label</label>
                            <input
                                style={styles.input}
                                value={newMaleLabel}
                                onChange={(e) => setNewMaleLabel(e.target.value)}
                                placeholder="Men or Boys"
                            />
                        </div>
                        <div>
                            <label style={styles.label}>Female Label</label>
                            <input
                                style={styles.input}
                                value={newFemaleLabel}
                                onChange={(e) => setNewFemaleLabel(e.target.value)}
                                placeholder="Women or Girls"
                            />
                        </div>
                        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '8px' }}>
                            <button
                                type="submit"
                                style={styles.primaryBtn}
                                disabled={createTournamentMutation.isPending}
                            >
                                {createTournamentMutation.isPending ? 'Saving...' : 'Save Tournament'}
                            </button>
                            <button
                                type="button"
                                style={styles.secondaryBtn}
                                onClick={() => setShowQuickAdd(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {/* Tournaments Grid */}
            <div style={styles.grid}>
                {filteredTournaments.length === 0 && (
                    <p style={{ color: '#64748b' }}>
                        {appliedSearch
                            ? `No tournaments found for "${appliedSearch}".`
                            : 'No tournaments yet. Click "+ Add Tournament" above.'}
                    </p>
                )}

                {filteredTournaments.map((t: any) => {
                    const isPub = Boolean(t.isPublic ?? t.public ?? true);
                    const isSelected = selectedTournamentId === t.id;

                    return (
                        <div
                            key={t.id}
                            style={{
                                ...styles.gridCard,
                                position: 'relative',
                                borderColor: isSelected ? '#2563eb' : '#e2e8f0',
                            }}
                            onClick={() => handleSelectTournament(t.id)}
                        >
                            <span
                                style={{
                                    position: 'absolute',
                                    top: '12px',
                                    right: '12px',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    padding: '3px 8px',
                                    borderRadius: '999px',
                                    backgroundColor: isPub ? '#dcfce7' : '#f1f5f9',
                                    color: isPub ? '#15803d' : '#475569',
                                }}
                            >
                                {isPub ? 'PUBLIC' : 'PRIVATE'}
                            </span>

                            <div style={{ paddingRight: '68px' }}>
                                <span style={styles.tierBadge}>
                                    {t.competitorScope || 'EVENT_LEVEL'}
                                </span>
                                <h4 style={{ ...styles.gridCardTitle, marginTop: '10px' }}>
                                    {t.name || t.title}
                                </h4>
                                <p style={styles.sectionSub}>
                                    Labels: {t.maleLabel || 'Men'} / {t.femaleLabel || 'Women'}
                                </p>
                            </div>

                            <div
                                style={{
                                    marginTop: '14px',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <button
                                    type="button"
                                    style={styles.secondaryBtn}
                                    onClick={() => handleSelectTournament(t.id)}
                                >
                                    Manage Structure →
                                </button>
                                <button
                                    type="button"
                                    style={styles.dangerBtn}
                                    onClick={() =>
                                        deleteTournamentMutation.mutate(
                                            { id: t.id },
                                            { onSuccess: () => refetchTournaments() }
                                        )
                                    }
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Divisions Grid inside Selected Tournament */}
            {selectedTournamentId && divisions.length > 0 && (
                <div style={{ marginTop: '24px' }}>
                    <h4 style={{ margin: '0 0 12px 0' }}>Divisions in Selected Tournament</h4>
                    <div style={styles.grid}>
                        {divisions.map((d: any) => (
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
                                <p style={styles.gridCardDesc}>Select division for filtering →</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {showBuilder && (
                <div style={{ marginTop: '24px' }}>
                    <TournamentBuilderView
                        externalTournaments={tournaments}
                        selectedTournamentId={selectedTournamentId}
                        onSelectTournament={handleSelectTournament}
                    />
                </div>
            )}
        </div>
    );
};

export const TenantAdminPanel: React.FC = () => {
    return (
        <div>
            <TenantAdminTournamentsSection />
        </div>
    );
};
