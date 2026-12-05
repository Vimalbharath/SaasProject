import React, { useMemo, useState } from 'react';
import {
    useGetAllTenants,
    useGetPendingTenants,
    useApproveTenant,
    useDeleteTenant,
    useGetAllUsers,
    useAddCreditsToUser,
    type AdminUserDTO,
} from '@saas/api-client';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

interface AdminUser {
    id: number;
    fullName: string;
    username: string;
    email?: string;
    avatarUrl?: string;
    joinedAt?: string;
    role: string;
    credits: number;
    tenantId?: number;
    tenantName?: string;
    tenantStatus?: string;
}

export const SuperAdminPanel: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'TENANTS' | 'USERS'>('TENANTS');
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
    const [userSearch, setUserSearch] = useState('');

    const { data: allTenants, refetch: refetchAllTenants } = useGetAllTenants();
    const { data: pendingTenants, refetch: refetchPendingTenants } = useGetPendingTenants();
    const approveTenantMutation = useApproveTenant();
    const deleteTenantMutation = useDeleteTenant();

    const {
        data: allUsersRes,
        isLoading: isLoadingUsers,
        refetch: refetchAllUsers,
    } = useGetAllUsers();
    const addCreditsMutation = useAddCreditsToUser();

    const users: AdminUserDTO[] = useMemo(() => {
        const raw = allUsersRes?.data ?? allUsersRes;
        return Array.isArray(raw) ? raw : [];
    }, [allUsersRes]);

    const filteredUsers = useMemo(() => {
        const q = userSearch.trim().toLowerCase();
        if (!q) return users;
        return users.filter(
            (u) =>
                (u.fullName || '').toLowerCase().includes(q) ||
                (u.username || '').toLowerCase().includes(q) ||
                (u.email || '').toLowerCase().includes(q) ||
                (u.tenantName || '').toLowerCase().includes(q)
        );
    }, [users, userSearch]);

    const selectedUser = useMemo(
        () => users.find((u) => u.id != null && u.id === selectedUserId) ?? null,
        [users, selectedUserId]
    );

    const handleAdd100Credits = (userId?: number) => {
        if (userId == null) return;
        addCreditsMutation.mutate(
            { id: userId, params: { amount: 100 } },
            {
                onSuccess: () => {
                    refetchAllUsers();
                },
                onError: (err: any) => {
                    alert(
                        'Failed to add credits: ' +
                        (err?.response?.data?.message || err?.message || 'Unknown error')
                    );
                },
            }
        );
    };

    const getInitials = (u: AdminUserDTO) =>
        (u.fullName || u.username || 'U')
            .split(' ')
            .filter(Boolean)
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();


    const refreshAll = () => {
        refetchPendingTenants();
        refetchAllTenants();
        refetchAllUsers();
    };



    return (
        <div style={styles.card}>
            {/* Header + Tabs */}
            <div style={styles.sectionHeader}>
                <div>
                    <h3 style={styles.sectionTitle}>Platform Super Admin</h3>
                    <p style={styles.sectionSub}>
                        Approve organizations, manage tenants, and allocate user credits.
                    </p>
                </div>
                <button style={styles.secondaryBtn} onClick={refreshAll}>
                    Refresh
                </button>
            </div>

            <div
                style={{
                    display: 'flex',
                    gap: '8px',
                    marginBottom: '20px',
                    paddingBottom: '12px',
                    borderBottom: '1px solid #e2e8f0',
                    flexWrap: 'wrap',
                }}
            >
                <button
                    type="button"
                    style={activeTab === 'TENANTS' ? styles.primaryBtn : styles.secondaryBtn}
                    onClick={() => setActiveTab('TENANTS')}
                >
                    Organizations ({Array.isArray(allTenants?.data) ? allTenants?.data.length : 0})
                </button>
                <button
                    type="button"
                    style={activeTab === 'USERS' ? styles.primaryBtn : styles.secondaryBtn}
                    onClick={() => setActiveTab('USERS')}
                >
                    Users & Credits ({users.length})
                </button>
            </div>

            {activeTab === 'TENANTS' ? (
                <>
                    <h4>Pending Approvals</h4>
                    {Array.isArray(pendingTenants?.data) && pendingTenants?.data.length === 0 && (
                        <p style={styles.sectionSub}>No pending organization approvals.</p>
                    )}
                    {Array.isArray(pendingTenants?.data) &&
                        pendingTenants?.data.map((t: any) => (
                            <div key={t.id} style={styles.listRow}>
                                <span>
                                    {t.name} ({t.tier})
                                </span>
                                <button
                                    style={styles.successBtn}
                                    onClick={() =>
                                        approveTenantMutation.mutate({ id: t.id }, { onSuccess: refreshAll })
                                    }
                                >
                                    Approve Organization
                                </button>
                            </div>
                        ))}

                    <h4 style={{ marginTop: '24px' }}>All Registered Tenants</h4>
                    {Array.isArray(allTenants?.data) &&
                        allTenants?.data.map((t: any) => (
                            <div key={t.id} style={styles.listRow}>
                                <span>
                                    {t.name} ({t.tier}) — <strong>{t.status}</strong>
                                </span>
                                <button
                                    style={styles.dangerBtn}
                                    onClick={() =>
                                        deleteTenantMutation.mutate({ id: t.id }, { onSuccess: refreshAll })
                                    }
                                >
                                    Delete
                                </button>
                            </div>
                        ))}
                </>
            ) : (
                <>
                    {/* Search Bar */}
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '12px',
                            marginBottom: '16px',
                            flexWrap: 'wrap',
                        }}
                    >
                        <input
                            style={{ ...styles.input, maxWidth: '340px' }}
                            placeholder="Search by name, username, email, or org..."
                            value={userSearch}
                            onChange={(e) => setUserSearch(e.target.value)}
                        />
                        <span style={styles.sectionSub}>
                            Click any user card to inspect details & grant credits
                        </span>
                    </div>

                    {/* Selected User Detail Inspector */}
                    {selectedUser && (
                        <div
                            style={{
                                ...styles.tenantBanner,
                                border: '2px solid #2563eb',
                                backgroundColor: '#f8fafc',
                                marginBottom: '20px',
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                                {selectedUser.avatarUrl ? (
                                    <img
                                        src={selectedUser.avatarUrl}
                                        alt={selectedUser.fullName}
                                        style={{
                                            width: '52px',
                                            height: '52px',
                                            borderRadius: '50%',
                                            objectFit: 'cover',
                                        }}
                                    />
                                ) : (
                                    <div
                                        style={{
                                            width: '52px',
                                            height: '52px',
                                            borderRadius: '50%',
                                            backgroundColor: '#1e3a8a',
                                            color: '#ffffff',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: 700,
                                            fontSize: '18px',
                                        }}
                                    >
                                        {getInitials(selectedUser)}
                                    </div>
                                )}

                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                        <strong style={{ fontSize: '17px' }}>
                                            {selectedUser.fullName || selectedUser.username}
                                        </strong>
                                        <span style={styles.tierBadge}>{selectedUser.role}</span>
                                        <span
                                            style={{
                                                ...styles.tierBadge,
                                                backgroundColor: '#dcfce7',
                                                color: '#15803d',
                                            }}
                                        >
                                            {selectedUser.credits} Credits
                                        </span>
                                    </div>
                                    <p style={{ ...styles.sectionSub, margin: '4px 0 0 0' }}>
                                        @{selectedUser.username} • {selectedUser.email || 'No email'} • Joined{' '}
                                        {selectedUser.joinedAt
                                            ? new Date(selectedUser.joinedAt).toLocaleDateString()
                                            : 'N/A'}
                                    </p>
                                    <p style={{ ...styles.sectionSub, margin: '2px 0 0 0' }}>
                                        Organization:{' '}
                                        <strong>
                                            {selectedUser.tenantName
                                                ? `${selectedUser.tenantName} (${selectedUser.tenantStatus})`
                                                : 'None'}
                                        </strong>
                                    </p>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                <button
                                    type="button"
                                    style={styles.successBtn}
                                    disabled={addCreditsMutation.isPending}
                                    onClick={() => handleAdd100Credits(selectedUser.id)}
                                >
                                    {addCreditsMutation.isPending ? 'Adding...' : '+ Add 100 Credits'}
                                </button>
                                <button
                                    type="button"
                                    style={styles.secondaryBtn}
                                    onClick={() => setSelectedUserId(null)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Clickable Users Grid */}
                    {isLoadingUsers ? (
                        <p style={styles.sectionSub}>Loading users...</p>
                    ) : filteredUsers.length === 0 ? (
                        <p style={styles.sectionSub}>No users match your search.</p>
                    ) : (
                        <div style={styles.grid}>
                            {filteredUsers.map((u, idx) => {
                                const userCredits = u.credits ?? 0;
                                const isSelected = u.id != null && u.id === selectedUserId;
                                return (
                                    <div
                                        key={u.id ?? u.username ?? idx}
                                        onClick={() => u.id != null && setSelectedUserId(u.id)}
                                        style={{
                                            ...styles.scoreCard,
                                            cursor: 'pointer',
                                            border: isSelected
                                                ? '2px solid #2563eb'
                                                : '1px solid #e2e8f0',
                                            backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                                        }}
                                    >
                                        <div style={styles.cardTop}>
                                            <span style={styles.tierBadge}>{u.role || 'PLAYER'}</span>
                                            <span
                                                style={{
                                                    ...styles.tierBadge,
                                                    backgroundColor:
                                                        userCredits >= 100 ? '#dcfce7' : '#fef3c7',
                                                    color: userCredits >= 100 ? '#15803d' : '#b45309',
                                                }}
                                            >
                                                {userCredits} Credits
                                            </span>
                                        </div>
                                        {/* ...rest of card */}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};