import React, { useMemo, useState } from 'react';
import { NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
    useCreateTenantForLoggedInUser,
    useGetMyProfile,
} from '@saas/api-client';
import { useAuth } from '../../context/AuthContext';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

const TIER_OPTIONS = [
    {
        key: 'BASIC',
        title: 'Basic Tier',
        cost: 100,
        badge: '100 CREDITS',
        quotas: '1 Tournament • 1 Game • 25 Matches',
        subtitle: 'Starter workspace for single-sport leagues, clubs & school meets',
    },
    {
        key: 'INTERMEDIATE',
        title: 'Intermediate Tier',
        cost: 300,
        badge: '300 CREDITS',
        quotas: '3 Tournaments • 5 Games • 50 Matches',
        subtitle: 'Multi-division houses, seasonal tournaments & growing clubs',
    },
    {
        key: 'ADVANCED',
        title: 'Advanced Tier',
        cost: 500,
        badge: '500 CREDITS',
        quotas: '5 Tournaments • 10 Games • 100 Matches',
        subtitle: 'Full multi-sport meets, committee delegation & large brackets',
    },
] as const;

type TierKey = (typeof TIER_OPTIONS)[number]['key'];

export const RegOrgForm: React.FC = () => {
    const { isAuthenticated, setSession } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [regOrgName, setRegOrgName] = useState('');
    const [regTier, setRegTier] = useState<TierKey>('BASIC');

    const {
        data: profileRes,
        isLoading: isLoadingProfile,
        error: profileError,
    } = useGetMyProfile({
        query: { enabled: isAuthenticated },
    });

    const createOrgMutation = useCreateTenantForLoggedInUser();

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    const profile: any = profileRes?.data ?? profileRes;
    const availableCredits = typeof profile?.credits === 'number' ? profile.credits : 0;
    const existingTenantId = profile?.tenantId;

    const selectedTier = useMemo(
        () => TIER_OPTIONS.find((t) => t.key === regTier) ?? TIER_OPTIONS[0],
        [regTier]
    );

    const requiredCredits = selectedTier.cost;
    const hasEnoughCredits = availableCredits >= requiredCredits;
    const creditShortfall = Math.max(0, requiredCredits - availableCredits);

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        if (!regOrgName.trim() || !hasEnoughCredits || existingTenantId) return;

        createOrgMutation.mutate(
            {
                data: {
                    organizationName: regOrgName.trim(),
                    tier: selectedTier.key,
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

    const optionCardStyle = (selected: boolean, affordable: boolean): React.CSSProperties => ({
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        padding: '14px 16px',
        borderRadius: '10px',
        border: selected ? '2px solid #2563eb' : '1px solid #cbd5e1',
        backgroundColor: selected ? '#eff6ff' : affordable ? '#ffffff' : '#f8fafc',
        opacity: affordable ? 1 : 0.85,
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'border-color 0.15s ease, background-color 0.15s ease',
    });

    return (
        <div style={{ ...styles.container, paddingTop: '28px' }}>
            {/* Credit Balance & Selected Tier Requirement Banner */}
            <div style={styles.tenantBanner}>
                <div>
                    <span style={styles.label}>Available Credits</span>
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            marginTop: '4px',
                            flexWrap: 'wrap',
                        }}
                    >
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
                                    ? `${selectedTier.title}: ${requiredCredits} credits required`
                                    : `${selectedTier.title} needs ${creditShortfall} more credits`}
                            </span>
                        )}
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {!isLoadingProfile && (
                        <button
                            type="button"
                            style={styles.primaryBtn}
                            onClick={() => navigate('/creditspack')}
                        >
                            + Get Credits
                        </button>
                    )}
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
                            Your logged-in account (
                            <strong>{profile?.fullName || profile?.username}</strong>) will be
                            assigned as the Tenant Admin. You can start on Basic (100 credits) and
                            upgrade tiers anytime.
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
                                disabled={isLoadingProfile || createOrgMutation.isPending}
                                required
                            />
                        </div>

                        <div style={{ marginBottom: '22px' }}>
                            <label style={styles.label}>Plan Tier</label>
                            <div style={styles.grid}>
                                {TIER_OPTIONS.map((opt) => {
                                    const affordable = availableCredits >= opt.cost;
                                    return (
                                        <button
                                            key={opt.key}
                                            type="button"
                                            style={optionCardStyle(regTier === opt.key, affordable)}
                                            onClick={() => setRegTier(opt.key)}
                                            disabled={isLoadingProfile || createOrgMutation.isPending}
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
                                                <span
                                                    style={{
                                                        fontWeight: 700,
                                                        fontSize: '15px',
                                                        color: '#0f172a',
                                                    }}
                                                >
                                                    {opt.title}
                                                </span>
                                                <span style={styles.tierBadge}>{opt.badge}</span>
                                            </div>
                                            <span
                                                style={{
                                                    fontSize: '12px',
                                                    fontWeight: 600,
                                                    color: '#1d4ed8',
                                                }}
                                            >
                                                {opt.quotas}
                                            </span>
                                            <span style={{ fontSize: '13px', color: '#475569' }}>
                                                {opt.subtitle}
                                            </span>
                                        </button>
                                    );
                                })}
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
                                Cost: <strong>{requiredCredits} Credits</strong> ({selectedTier.title}) • Remaining:{' '}
                                <strong>{Math.max(0, availableCredits - requiredCredits)} Credits</strong>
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
                                    : hasEnoughCredits
                                        ? `Create ${selectedTier.title} (${requiredCredits} Credits)`
                                        : `Need ${creditShortfall} More Credits`}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};