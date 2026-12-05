import React, { useCallback, useEffect, useState } from 'react';
import { NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    useCreateTenantForLoggedInUser,
    useGetMyProfile,
} from '@saas/api-client';
import { useAuth } from '../../context/AuthContext';
import { CreditPacksGrid } from './CreditPacksGrid';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

const ORG_CREATION_COST = 100;

const TIER_OPTIONS = [
    {
        key: 'FREE',
        title: 'Free Tier',
        badge: '100 CREDITS',
        subtitle: 'Single-tenant workspace for local leagues, clubs & school meets',
    },
    {
        key: 'PRO',
        title: 'Pro Tier',
        badge: '100 CREDITS',
        subtitle: 'Multi-division houses, unlimited events & custom brackets',
    },
    {
        key: 'ADVANCED',
        title: 'Advanced Tier',
        badge: '100 CREDITS',
        subtitle: 'Multi-sport meets, committee roles & full tournament analytics',
    },
] as const;

type TierKey = (typeof TIER_OPTIONS)[number]['key'];

interface CreditRequest {
    id: number;
    amount: number;
    status: string;
    requestedAt?: string;
}

export const RegOrgForm: React.FC = () => {
    const { isAuthenticated, token, setSession } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [regOrgName, setRegOrgName] = useState('');
    const [regTier, setRegTier] = useState<TierKey>('FREE');
    const [userRequests, setUserRequests] = useState<CreditRequest[]>([]);
    const [isSubmittingCreditAction, setIsSubmittingCreditAction] = useState(false);

    const authHeaders = token ? { Authorization: `Bearer ${token}` } : undefined;

    const {
        data: profileRes,
        isLoading: isLoadingProfile,
        error: profileError,
        refetch: refetchProfile,
    } = useGetMyProfile({
        query: { enabled: isAuthenticated },
    });

    const fetchCreditRequests = useCallback(async () => {
        if (!token) return;
        try {
            const res = await axios.get('/api/me/credit-requests', {
                headers: authHeaders,
            });
            setUserRequests(Array.isArray(res.data) ? res.data : []);
        } catch {
            setUserRequests([]);
        }
    }, [token, authHeaders]);

    useEffect(() => {
        if (isAuthenticated) {
            fetchCreditRequests();
        }
    }, [isAuthenticated, fetchCreditRequests]);

    const createOrgMutation = useCreateTenantForLoggedInUser();

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    const profile: any = profileRes?.data ?? profileRes;
    const availableCredits = typeof profile?.credits === 'number' ? profile.credits : 0;
    const hasEnoughCredits = availableCredits >= ORG_CREATION_COST;
    const existingTenantId = profile?.tenantId;

    const pendingRequest = userRequests.find((r) => r.status === 'PENDING');
    const freeCreditsClaimed = availableCredits >= 100 || userRequests.some((r) => r.status === 'APPROVED' || r.status === 'CLAIMED');

    const handleClaimFreeCredits = async () => {
        setIsSubmittingCreditAction(true);
        try {
            await axios.post('/api/me/credits/claim-free', {}, { headers: authHeaders });
            await Promise.all([refetchProfile(), fetchCreditRequests()]);
        } catch (err: any) {
            alert(
                'Failed to claim free credits: ' +
                (err?.response?.data?.message || err?.message || 'Unknown error')
            );
        } finally {
            setIsSubmittingCreditAction(false);
        }
    };

    const handleRequestCreditPack = async (amount: 100 | 300 | 500) => {
        setIsSubmittingCreditAction(true);
        try {
            await axios.post(
                '/api/me/credit-requests',
                { amount },
                { headers: authHeaders }
            );
            await fetchCreditRequests();
        } catch (err: any) {
            alert(
                'Failed to submit credit request: ' +
                (err?.response?.data?.message || err?.message || 'Unknown error')
            );
        } finally {
            setIsSubmittingCreditAction(false);
        }
    };

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        if (!regOrgName.trim() || !hasEnoughCredits || existingTenantId) return;

        createOrgMutation.mutate(
            {
                data: {
                    organizationName: regOrgName.trim(),
                    tier: regTier,
                },
            },
            {
                onSuccess: (res: any) => {
                    const data = res?.data ?? res;
                    if (data?.token && data?.role && data?.tenantId) {
                        setSession(data.token, data.role, data.tenantId);
                    }
                    setRegOrgName('');
                    navigate(data?.tenantId ? `/tenant/${data.tenantId}` : '/profile', {
                        replace: true,
                    });
                },
                onError: (err: any) => {
                    const msg =
                        err?.response?.data?.message ||
                        err?.response?.data ||
                        err?.message ||
                        'Organization creation failed.';
                    alert('Registration failed: ' + msg);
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

    return (
        <div style={{ ...styles.container, paddingTop: '28px' }}>
            {/* Credit Balance & Account Status Banner */}
            <div style={styles.tenantBanner}>
                <div>
                    <span style={styles.label}>Available Credits</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '20px', color: '#0f172a' }}>
                            {isLoadingProfile ? 'Loading...' : `${availableCredits} Credits`}
                        </strong>
                        {!isLoadingProfile && (
                            <span
                                style={{
                                    ...styles.tierBadge,
                                    backgroundColor: hasEnoughCredits ? '#dcfce7' : '#fee2e2',
                                    color: hasEnoughCredits ? '#15803d' : '#b91c1c',
                                }}
                            >
                                {hasEnoughCredits
                                    ? `${ORG_CREATION_COST} credits required`
                                    : `Need ${ORG_CREATION_COST - availableCredits} more credits`}
                            </span>
                        )}
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <NavLink to="/" style={{ ...styles.secondaryBtn, textDecoration: 'none' }}>
                        Close
                    </NavLink>
                </div>
            </div>

            {profileError && (
                <div style={{ ...styles.card, borderColor: '#fecaca', backgroundColor: '#fef2f2' }}>
                    <p style={{ color: '#b91c1c', margin: 0, fontSize: '14px' }}>
                        Could not load your profile credits. Please refresh or sign in again.
                    </p>
                </div>
            )}

            {!isLoadingProfile && !hasEnoughCredits && !existingTenantId && (
                <CreditPacksGrid
                    currentCredits={availableCredits}
                    freeCreditsClaimed={freeCreditsClaimed}
                    hasPendingRequest={Boolean(pendingRequest)}
                    pendingAmount={pendingRequest?.amount}
                    isSubmitting={isSubmittingCreditAction}
                    onClaimFree={handleClaimFreeCredits}
                    onRequestPack={handleRequestCreditPack}
                />
            )}

            {!isLoadingProfile && existingTenantId ? (
                <div style={styles.card}>
                    <h3 style={styles.sectionTitle}>Workspace Already Exists</h3>
                    <p style={{ ...styles.sectionSub, marginBottom: '16px' }}>
                        Your account is already linked to{' '}
                        <strong>{profile?.tenantName || `Organization #${existingTenantId}`}</strong>.
                    </p>
                    <button
                        type="button"
                        style={styles.primaryBtn}
                        onClick={() => navigate(`/tenant/${existingTenantId}`)}
                    >
                        Open My Workspace →
                    </button>
                </div>
            ) : (
                <div style={styles.card}>
                    <div style={{ marginBottom: '18px' }}>
                        <h3 style={styles.sectionTitle}>Create New Organization Workspace</h3>
                        <p style={styles.sectionSub}>
                            Your logged-in account (<strong>{profile?.fullName || profile?.username}</strong>) will be assigned as the Tenant Admin.
                        </p>
                    </div>

                    <form onSubmit={handleRegister}>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={styles.label}>Organization / Club Name *</label>
                            <input
                                style={styles.input}
                                placeholder="e.g., Chennai Super Strikers"
                                value={regOrgName}
                                onChange={(e) => setRegOrgName(e.target.value)}
                                disabled={isLoadingProfile || !hasEnoughCredits || createOrgMutation.isPending}
                                required
                            />
                        </div>

                        <div style={{ marginBottom: '22px' }}>
                            <label style={styles.label}>Plan Tier</label>
                            <div style={styles.grid}>
                                {TIER_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.key}
                                        type="button"
                                        style={optionCardStyle(regTier === opt.key)}
                                        onClick={() => setRegTier(opt.key)}
                                        disabled={isLoadingProfile || !hasEnoughCredits || createOrgMutation.isPending}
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
                                                {opt.title}
                                            </span>
                                            <span style={styles.tierBadge}>{opt.badge}</span>
                                        </div>
                                        <span style={{ fontSize: '13px', color: '#475569' }}>
                                            {opt.subtitle}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '12px',
                                paddingTop: '14px',
                                borderTop: '1px solid #e2e8f0',
                            }}
                        >
                            <span style={{ fontSize: '13px', color: '#475569' }}>
                                Cost: <strong>{ORG_CREATION_COST} Credits</strong> • Remaining:{' '}
                                <strong>{Math.max(0, availableCredits - ORG_CREATION_COST)} Credits</strong>
                            </span>

                            <button
                                type="submit"
                                style={styles.primaryBtn}
                                disabled={
                                    isLoadingProfile ||
                                    !hasEnoughCredits ||
                                    !regOrgName.trim() ||
                                    createOrgMutation.isPending
                                }
                            >
                                {createOrgMutation.isPending
                                    ? 'Creating Workspace...'
                                    : `Create Workspace (${ORG_CREATION_COST} Credits)`}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};
