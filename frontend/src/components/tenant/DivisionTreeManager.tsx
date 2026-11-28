import React, { useState } from 'react';
import { useCreateDivision } from '@saas/api-client';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

interface Props {
    tournamentId: number;
    divisions: any[];
    onChanged: () => void;
}

export const DivisionTreeManager: React.FC<Props> = ({ tournamentId, divisions, onChanged }) => {
    const [name, setName] = useState('');
    const [parentId, setParentId] = useState('');
    const createDivisionMutation = useCreateDivision();

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        createDivisionMutation.mutate(
            {
                tournamentId,
                data: {
                    name: name.trim(),
                    parentId: parentId ? Number(parentId) : undefined,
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
                Optional: Create Standards (e.g., <strong>6th Std</strong>) as top-level divisions, then add child Sections (<strong>Section A</strong>, <strong>Section B</strong>) under them.
            </p>
            <form onSubmit={handleAdd} style={styles.formGrid}>
                <div>
                    <label style={styles.label}>Division / Standard / Section Name</label>
                    <input
                        style={styles.input}
                        placeholder="e.g., 6th Std or Section A"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>
                <div>
                    <label style={styles.label}>Parent Division (Optional)</label>
                    <select style={styles.input} value={parentId} onChange={(e) => setParentId(e.target.value)}>
                        <option value="">None (Top-Level Standard / Group)</option>
                        {divisions.map((d) => (
                            <option key={d.id} value={d.id}>
                                {d.parent ? `${d.parent.name} → ${d.name}` : d.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <button
                        type="submit"
                        style={styles.primaryBtn}
                        disabled={createDivisionMutation.isPending}
                    >
                        {createDivisionMutation.isPending ? 'Adding...' : '+ Add Division'}
                    </button>
                </div>
            </form>

            <div style={{ marginTop: '16px' }}>
                {divisions.map((d) => (
                    <div key={d.id} style={styles.listRow}>
                        <span>
                            {d.parent ? (
                                <>
                                    <strong>{d.parent.name}</strong> → {d.name}
                                </>
                            ) : (
                                <strong>{d.name}</strong>
                            )}
                        </span>
                        <span style={styles.tierBadge}>ID #{d.id}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};
