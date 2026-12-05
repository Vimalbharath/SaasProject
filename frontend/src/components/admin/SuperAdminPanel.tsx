import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
    useGetAllTenants,
    useDeleteTenant,
    useGetAllUsers,
    useAddCreditsToUser,
} from '@saas/api-client';
import { useAuth } from '../../context/AuthContext';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

type SuperAdminTab = 'CREDIT_REQUESTS' | 'USERS' | 'ORGANIZATIONS';

interface AdminUserItem {
    id?: number;
    fullName?: string;
    username?: string;
    email?: string;
    avatarUrl?: string;
    joinedAt?: string;
    role?: string;
    credits?: number;
    tenantId?: number | null;
    tenantName?: string | null;
    tenantStatus?: string | null;
}

interface CreditRequestItem {
    id: number;
    userId: number;
    fullName?: string;
    username: string;
    email?: string;
    currentCredits?: number;
    amount: number;
    status: string;
    requestedAt?: string;
}

export const SuperAdminPanel: React.FC = () => {
    const { token } = useAuth();
    const [activeTab, setActiveTab] = useState<SuperAdminTab>('CREDIT_REQUESTS');
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
    const [userSearch, setUserSearch] = useState('');
    const [orgSearch, setOrgSearch] = useState('');

    // Credit Requests state (works even before Orval regenerates new endpoints)
    const [pendingRequests, setPendingRequests] = useState<CreditRequestItem[]>([]);
    const [isLoadingRequests, setIsLoadingRequests] = useState(false);
    const [processingRequestId, setProcessingRequestId] = useState<number | null>(null);

    const authHeaders = useMemo(
        () => (token ? { Authorization: `Bearer ${token}` } : undefined),
        [token]
    );

    const fetchPendingRequests = useCallback(async () => {
        setIsLoadingRequests(true);
        try {
            const res = await axios.get('/api/super-admin/credit-requests/pending', {
                headers: authHeaders,
            });
            setPendingRequests(Array.isArray(res.data) ? res.data : []);
        } catch {
            setPendingRequests([]);
        } finally {
            setIsLoadingRequests(false);
        }
    }, [authHeaders]);

    useEffect(() => {
        fetchPendingRequests();
    }, [fetchPendingRequests]);

    // Users & Direct Credit Grant Orval hooks
    const {
        data: allUsersRes,
        isLoading: isLoadingUsers,
        refetch: refetchAllUsers,
    } = useGetAllUsers();
    const addCreditsMutation = useAddCreditsToUser();

    // Organizations Orval hooks
    const {
        data: allTenantsRes,
        isLoading: isLoadingTenants,
        refetch: refetchAllTenants,
    } = useGetAllTenants();
    const deleteTenantMutation = useDeleteTenant();

    const users: AdminUserItem[] = useMemo(() => {
        const raw = allUsersRes?.data ?? allUsersRes;
        return Array.isArray(raw) ? raw : [];
    }, [allUsersRes]);

    const tenants: any[] = useMemo(() => {
        const raw = allTenantsRes?.data ?? allTenantsRes;
        return Array.isArray(raw) ? raw : [];
    }, [allTenantsRes]);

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

    const filteredTenants = useMemo(() => {
        const q = orgSearch.trim().toLowerCase();
        if (!q) return tenants;
        return tenants.filter(
            (t) =>
                (t.name || '').toLowerCase().includes(q) ||
                (t.tier || '').toLowerCase().includes(q) ||
                (t.status || '').toLowerCase().includes(q)
        );
    }, [tenants, orgSearch]);

    const selectedUser = useMemo(
        () => users.find((u) => u.id != null && u.id === selectedUserId) ?? null,
        [users, selectedUserId]
    );

    const refreshAll = () => {
        fetchPendingRequests();
        refetchAllUsers();
        refetchAllTenants();
    };

    const handleApproveRequest = async (requestId: number) => {
        setProcessingRequestId(requestId);
        try {
            await axios.post(
                `/api/super-admin/credit-requests/${requestId}/approve`,
                {},
                { headers: authHeaders }
            );
            await Promise.all([fetchPendingRequests(), refetchAllUsers()]);
        } catch (err: any) {
            alert(
                'Failed to approve credit request: ' +
                (err?.response?.data?.message || err?.message || 'Unknown error')
            );
        } finally {
            setProcessingRequestId(null);
        }
    };

    const handleRejectRequest = async (requestId: number) => {
        setProcessingRequestId(requestId);
        try {
            await axios.post(
                `/api/super-admin/credit-requests/${requestId}/reject`,
                {},
                { headers: authHeaders }
            );
            await fetchPendingRequests();
        } catch (err: any) {
            alert(
                'Failed to reject credit request: ' +
                (err?.response?.data?.message || err?.message || 'Unknown error')
            );
        } finally {
            setProcessingRequestId(null);
        }
    };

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

    const handleDeleteTenant = (tenantId?: number, tenantName?: string) => {
        if (tenantId == null) return;
        if (!window.confirm(`Delete organization "${tenantName || tenantId}"? This cannot be undone.`)) {
            return;
        }
        deleteTenantMutation.mutate(
            { id: tenantId },
            {
                onSuccess: () => {
                    refetchAllTenants();
                    refetchAllUsers();
                },
                onError: (err: any) => {
                    alert(
                        'Failed to delete organization: ' +
                        (err?.response?.data?.message || err?.message || 'Unknown error')
                    );
                },
            }
        );
    };

    const getInitials = (u: AdminUserItem) =>
        (u.fullName || u.username || 'U')
            .split(' ')
            .filter(Boolean)
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();

    return (
        <div style={{ ...styles.container, paddingTop: '24px' }}>
            <div style={styles.card}>
                {/* Header */}
                <div style={styles.sectionHeader}>
                    <div>
                        <h3 style={styles.sectionTitle}>Platform Super Admin</h3>
                        <p style={styles.sectionSub}>
                            Approve user credit pack requests, inspect accounts, and manage organizations.
                        </p>
                    </div>
                    <button type="button" style={styles.secondaryBtn} onClick={refreshAll}>
                        Refresh All
                    </button>
                </div>

                {/* Navigation Tabs */}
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
                        style={
                            activeTab === 'CREDIT_REQUESTS'
                                ? styles.primaryBtn
                                : styles.secondaryBtn
                        }
                        onClick={() => setActiveTab('CREDIT_REQUESTS')}
                    >
                        Credit Requests ({pendingRequests.length})
                    </button>

                    <button
                        type="button"
                        style={activeTab === 'USERS' ? styles.primaryBtn : styles.secondaryBtn}
                        onClick={() => setActiveTab('USERS')}
                    >
                        Users & Credits ({users.length})
                    </button>

                    <button
                        type="button"
                        style={
                            activeTab === 'ORGANIZATIONS'
                                ? styles.primaryBtn
                                : styles.secondaryBtn
                        }
                        onClick={() => setActiveTab('ORGANIZATIONS')}
                    >
                        Organizations ({tenants.length})
                    </button>
                </div>

                {/* TAB 1: PENDING CREDIT REQUESTS */}
                {activeTab === 'CREDIT_REQUESTS' && (
                    <div>
                        <div style={{ marginBottom: '14px' }}>
                            <h4 style={{ margin: '0 0 4px 0' }}>
                                Pending Credit Top-Up Requests ({pendingRequests.length})
                            </h4>
                            <p style={styles.sectionSub}>
                                Organizations created with approved credits activate automatically.
                            </p>
                        </div>

                        {isLoadingRequests ? (
                            <p style={styles.sectionSub}>Loading pending credit requests...</p>
                        ) : pendingRequests.length === 0 ? (
                            <div
                                style={{
                                    padding: '24px',
                                    textAlign: 'center',
                                    backgroundColor: '#f8fafc',
                                    borderRadius: '10px',
                                    border: '1px dashed #cbd5e1',
                                }}
                            >
                                <p style={{ margin: 0, fontWeight: 600, color: '#475569' }}>
                                    All caught up — no pending credit requests.
                                </p>
                            </div>
                        ) : (
                            <div style={styles.grid}>
                                {pendingRequests.map((req) => {
                                    const isBusy = processingRequestId === req.id;
                                    return (
                                        <div
                                            key={req.id}
                                            style={{
                                                ...styles.scoreCard,
                                                display: 'flex',
                                                flexDirection: 'column',
                                                justifyContent: 'space-between',
                                                gap: '12px',
                                            }}
                                        >
                                            <div>
                                                <div style={styles.cardTop}>
                                                    <span
                                                        style={{
                                                            ...styles.tierBadge,
                                                            backgroundColor: '#dcfce7',
                                                            color: '#15803d',
                                                            fontWeight: 700,
                                                        }}
                                                    >
                                                        +{req.amount} Credits
                                                    </span>
                                                    <span style={styles.tierBadge}>
                                                        Balance: {req.currentCredits ?? 0}
                                                    </span>
                                                </div>

                                                <h4 style={{ ...styles.gridCardTitle, marginTop: '8px' }}>
                                                    {req.fullName || req.username}
                                                </h4>
                                                <p style={{ ...styles.sectionSub, margin: '2px 0' }}>
                                                    @{req.username}
                                                    {req.email ? ` • ${req.email}` : ''}
                                                </p>
                                                <p
                                                    style={{
                                                        ...styles.sectionSub,
                                                        margin: '6px 0 0 0',
                                                        fontSize: '12px',
                                                    }}
                                                >
                                                    Requested:{' '}
                                                    {req.requestedAt
                                                        ? new Date(req.requestedAt).toLocaleString()
                                                        : 'Just now'}
                                                </p>
                                            </div>

                                            <div
                                                style={{
                                                    display: 'flex',
                                                    gap: '8px',
                                                    paddingTop: '10px',
                                                    borderTop: '1px solid #e2e8f0',
                                                }}
                                            >
                                                <button
                                                    type="button"
                                                    style={{ ...styles.successBtn, flex: 1 }}
                                                    disabled={isBusy}
                                                    onClick={() => handleApproveRequest(req.id)}
                                                >
                                                    {isBusy ? 'Approving...' : `Approve +${req.amount}`}
                                                </button>
                                                <button
                                                    type="button"
                                                    style={styles.dangerBtn}
                                                    disabled={isBusy}
                                                    onClick={() => handleRejectRequest(req.id)}
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 2: USERS & CREDITS GRID */}
                {activeTab === 'USERS' && (
                    <div>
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
                                style={{ ...styles.input, maxWidth: '360px' }}
                                placeholder="Search users by name, username, email, or org..."
                                value={userSearch}
                                onChange={(e) => setUserSearch(e.target.value)}
                            />
                            <span style={styles.sectionSub}>
                                Select a user card to view full details & grant +100 credits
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
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '14px',
                                        flexWrap: 'wrap',
                                    }}
                                >
                                    {selectedUser.avatarUrl ? (
                                        <img
                                            src={selectedUser.avatarUrl}
                                            alt={selectedUser.fullName || selectedUser.username}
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
                                        <div
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                flexWrap: 'wrap',
                                            }}
                                        >
                                            <strong style={{ fontSize: '17px' }}>
                                                {selectedUser.fullName || selectedUser.username}
                                            </strong>
                                            <span style={styles.tierBadge}>
                                                {selectedUser.role || 'PLAYER'}
                                            </span>
                                            <span
                                                style={{
                                                    ...styles.tierBadge,
                                                    backgroundColor: '#dcfce7',
                                                    color: '#15803d',
                                                }}
                                            >
                                                {selectedUser.credits ?? 0} Credits
                                            </span>
                                        </div>
                                        <p style={{ ...styles.sectionSub, margin: '4px 0 0 0' }}>
                                            @{selectedUser.username} •{' '}
                                            {selectedUser.email || 'No email'} • Joined{' '}
                                            {selectedUser.joinedAt
                                                ? new Date(selectedUser.joinedAt).toLocaleDateString()
                                                : 'N/A'}
                                        </p>
                                        <p style={{ ...styles.sectionSub, margin: '2px 0 0 0' }}>
                                            Organization:{' '}
                                            <strong>
                                                {selectedUser.tenantName
                                                    ? `${selectedUser.tenantName} (${selectedUser.tenantStatus || 'APPROVED'})`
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
                                        {addCreditsMutation.isPending
                                            ? 'Adding...'
                                            : '+ Add 100 Credits'}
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

                        {/* Users Grid */}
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
                                                <span style={styles.tierBadge}>
                                                    {u.role || 'PLAYER'}
                                                </span>
                                                <span
                                                    style={{
                                                        ...styles.tierBadge,
                                                        backgroundColor:
                                                            userCredits >= 100
                                                                ? '#dcfce7'
                                                                : '#fef3c7',
                                                        color:
                                                            userCredits >= 100
                                                                ? '#15803d'
                                                                : '#b45309',
                                                    }}
                                                >
                                                    {userCredits} Credits
                                                </span>
                                            </div>

                                            <h4 style={styles.gridCardTitle}>
                                                {u.fullName || u.username}
                                            </h4>
                                            <p style={{ ...styles.sectionSub, margin: '2px 0' }}>
                                                @{u.username}
                                            </p>
                                            <p style={{ ...styles.sectionSub, margin: '2px 0' }}>
                                                {u.email || 'No email provided'}
                                            </p>
                                            <p
                                                style={{
                                                    ...styles.sectionSub,
                                                    marginTop: '8px',
                                                    fontWeight: 600,
                                                }}
                                            >
                                                Org: {u.tenantName || '—'}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 3: ALL REGISTERED ORGANIZATIONS */}
                {activeTab === 'ORGANIZATIONS' && (
                    <div>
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
                                style={{ ...styles.input, maxWidth: '360px' }}
                                placeholder="Search organizations by name, tier, or status..."
                                value={orgSearch}
                                onChange={(e) => setOrgSearch(e.target.value)}
                            />
                            <span style={styles.sectionSub}>
                                Active workspaces created via user credits
                            </span>
                        </div>

                        {isLoadingTenants ? (
                            <p style={styles.sectionSub}>Loading organizations...</p>
                        ) : filteredTenants.length === 0 ? (
                            <p style={styles.sectionSub}>No organizations found.</p>
                        ) : (
                            <div style={styles.grid}>
                                {filteredTenants.map((t: any, idx: number) => (
                                    <div
                                        key={t.id ?? idx}
                                        style={{
                                            ...styles.scoreCard,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'space-between',
                                            gap: '12px',
                                        }}
                                    >
                                        <div>
                                            <div style={styles.cardTop}>
                                                <span style={styles.tierBadge}>{t.tier || 'FREE'}</span>
                                                <span
                                                    style={{
                                                        ...styles.tierBadge,
                                                        backgroundColor: '#dcfce7',
                                                        color: '#15803d',
                                                    }}
                                                >
                                                    {t.status || 'APPROVED'}
                                                </span>
                                            </div>
                                            <h4 style={{ ...styles.gridCardTitle, marginTop: '8px' }}>
                                                {t.name}
                                            </h4>
                                            <p style={{ ...styles.sectionSub, margin: '2px 0' }}>
                                                Workspace ID: #{t.id}
                                            </p>
                                        </div>

                                        <div
                                            style={{
                                                paddingTop: '10px',
                                                borderTop: '1px solid #e2e8f0',
                                                display: 'flex',
                                                justifyContent: 'flex-end',
                                            }}
                                        >
                                            <button
                                                type="button"
                                                style={styles.dangerBtn}
                                                disabled={deleteTenantMutation.isPending}
                                                onClick={() => handleDeleteTenant(t.id, t.name)}
                                            >
                                                Delete Organization
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};