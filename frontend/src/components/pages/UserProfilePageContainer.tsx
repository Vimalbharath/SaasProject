import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
    getGetMyProfileQueryKey,
    useChangePassword,
    useGetMyProfile,
    useUpdateMyProfile,
    useUpgradeTenantTier,
} from '@saas/api-client';
import { useAuth } from '../../context/AuthContext';
import { UserProfilePage, UserProfileData } from './UserProfilePage';
import { SkeletonCardGrid } from '../BackendStatusUI';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

type OrgTier = 'BASIC' | 'INTERMEDIATE' | 'ADVANCED';

interface ExtendedProfileData extends UserProfileData {
    credits?: number;
    tier?: string | null;
    tenantTier?: string | null;
    tournamentCount?: number;
    maxTournaments?: number;
    gameCount?: number;
    maxGames?: number;
    matchCount?: number;
    maxMatches?: number;
}

const TIER_LIMITS: Record<OrgTier, { tournaments: number; games: number; matches: number }> = {
    BASIC: { tournaments: 1, games: 1, matches: 25 },
    INTERMEDIATE: { tournaments: 3, games: 5, matches: 50 },
    ADVANCED: { tournaments: 5, games: 10, matches: 100 },
};

function normalizeTier(raw?: string | null): OrgTier {
    const upper = (raw || 'BASIC').trim().toUpperCase();
    if (upper === 'INTERMEDIATE') return 'INTERMEDIATE';
    if (upper === 'ADVANCED' || upper === 'PRO') return 'ADVANCED';
    return 'BASIC';
}

export const UserProfilePageContainer: React.FC = () => {
    const { isAuthenticated, tenantId: authTenantId, normalizedRole } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const [upgradeNotice, setUpgradeNotice] = useState<string | null>(null);
    const [creditBanner, setCreditBanner] = useState<{
        message: string;
        shortfall: number;
    } | null>(null);

    const {
        data: profileRes,
        isLoading,
        error: profileError,
        refetch,
    } = useGetMyProfile({
        query: { enabled: isAuthenticated },
    });

    const updateProfileMutation = useUpdateMyProfile();
    const changePasswordMutation = useChangePassword();
    const upgradeTenantMutation = useUpgradeTenantTier();

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    const rawProfile: any = profileRes?.data ?? profileRes;
    const profile: ExtendedProfileData | null = rawProfile
        ? {
            ...rawProfile,
            tenantId: rawProfile.tenantId ?? undefined,
            tenantName: rawProfile.tenantName ?? undefined,
            matchHistory: Array.isArray(rawProfile?.matchHistory) ? rawProfile.matchHistory : [],
        }
        : null;

    const invalidateProfile = async () => {
        await queryClient.invalidateQueries({ queryKey: getGetMyProfileQueryKey() });
        await refetch();
    };

    const handleUpdateProfile = async (payload: {
        fullName: string;
        username: string;
        avatarUrl: string;
    }) => {
        await updateProfileMutation.mutateAsync({ data: payload });
        await invalidateProfile();
    };

    const handleChangePassword = async (payload: {
        currentPassword: string;
        newPassword: string;
    }) => {
        await changePasswordMutation.mutateAsync({ data: payload });
    };

    const activeTenantId = profile?.tenantId ?? authTenantId;
    const credits = typeof profile?.credits === 'number' ? profile.credits : 0;
    const currentTier = normalizeTier(profile?.tenantTier ?? profile?.tier);
    const isTopTier = currentTier === 'ADVANCED';
    const isUpgrading = upgradeTenantMutation.isPending;

    const nextTier: 'INTERMEDIATE' | 'ADVANCED' | null =
        currentTier === 'BASIC'
            ? 'INTERMEDIATE'
            : currentTier === 'INTERMEDIATE'
                ? 'ADVANCED'
                : null;
    const nextUpgradeCost = nextTier ? 200 : 0;
    const canUpgradeNext = nextTier !== null && credits >= nextUpgradeCost;
    const canJumpToAdvanced = currentTier === 'BASIC' && credits >= 400;

    const handleUpgradeClick = async (
        targetTier: 'INTERMEDIATE' | 'ADVANCED',
        requiredCost: number
    ) => {
        if (isUpgrading) return;
        setUpgradeNotice(null);
        setCreditBanner(null);

        if (credits < requiredCost) {
            setCreditBanner({
                message: `Not enough credits to upgrade to ${targetTier} (needs ${requiredCost} credits, you have ${credits}). Buy credits to continue.`,
                shortfall: requiredCost - credits,
            });
            return;
        }

        try {
            const res: any = await upgradeTenantMutation.mutateAsync({
                data: { targetTier },
            });
            const data = res?.data ?? res;
            const updatedTier = normalizeTier(data?.tier ?? data?.tenantTier ?? targetTier);

            setUpgradeNotice(
                data?.message || `Organization upgraded to ${updatedTier}!`
            );

            // Optimistically update cached profile so tier changes immediately even before refetch resolves
            queryClient.setQueryData(getGetMyProfileQueryKey(), (old: any) => {
                if (!old) return old;
                const base = old?.data ?? old;
                const next = {
                    ...base,
                    tenantTier: updatedTier,
                    tier: updatedTier,
                    credits:
                        typeof data?.remainingCredits === 'number'
                            ? data.remainingCredits
                            : Math.max(0, (base.credits ?? credits) - requiredCost),
                    maxTournaments:
                        data?.maxTournaments ?? TIER_LIMITS[updatedTier].tournaments,
                    maxGames: data?.maxGames ?? TIER_LIMITS[updatedTier].games,
                    maxMatches: data?.maxMatches ?? TIER_LIMITS[updatedTier].matches,
                };
                return old?.data ? { ...old, data: next } : next;
            });

            await invalidateProfile();
        } catch (err: any) {
            const msg =
                err?.response?.data?.message ||
                err?.message ||
                'Could not upgrade organization tier.';
            if (msg.toLowerCase().includes('insufficient') || msg.toLowerCase().includes('credit')) {
                setCreditBanner({
                    message: `${msg} Buy credits to continue.`,
                    shortfall: Math.max(0, requiredCost - credits),
                });
            } else {
                alert(msg);
            }
        }
    };

    if (isLoading) {
        return (
            <div style={{ ...styles.container, paddingTop: '28px' }}>
                <SkeletonCardGrid count={3} gridStyle={styles.grid} />
            </div>
        );
    }

    if (profileError || !profile) {
        const errorMessage =
            (profileError as any)?.response?.data?.message ||
            (profileError as any)?.message ||
            'Failed to load profile.';

        return (
            <div style={{ ...styles.container, paddingTop: '28px' }}>
                <div style={styles.card}>
                    <h3 style={{ margin: '0 0 8px 0' }}>Unable to Load Profile</h3>
                    <p style={{ color: '#dc2626', fontSize: '14px' }}>{errorMessage}</p>
                    <button type="button" style={styles.primaryBtn} onClick={() => refetch()}>
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    const limits = {
        tournaments: profile.maxTournaments ?? TIER_LIMITS[currentTier].tournaments,
        games: profile.maxGames ?? TIER_LIMITS[currentTier].games,
        matches: profile.maxMatches ?? TIER_LIMITS[currentTier].matches,
    };

    return (
        <div>
            <div style={{ ...styles.container, paddingTop: '24px', paddingBottom: 0 }}>
                {creditBanner && (
                    <div
                        style={{
                            ...styles.card,
                            marginBottom: '12px',
                            borderColor: '#fca5a5',
                            backgroundColor: '#fef2f2',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '12px',
                            flexWrap: 'wrap',
                        }}
                    >
                        <span style={{ color: '#991b1b', fontSize: '14px', fontWeight: 600 }}>
                            {creditBanner.message}
                        </span>
                        <button
                            type="button"
                            style={styles.primaryBtn}
                            onClick={() => navigate('/creditspack')}
                        >
                            Buy Credits (+{creditBanner.shortfall} needed)
                        </button>
                    </div>
                )}

                <div style={styles.tenantBanner}>
                    <div>
                        <span style={styles.label}>
                            {activeTenantId ? 'Organization Workspace & Plan' : 'Organization Workspace & Credits'}
                        </span>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                marginTop: '4px',
                                flexWrap: 'wrap',
                            }}
                        >
                            {!isTopTier && (
                                <strong style={{ fontSize: '18px', color: '#0f172a' }}>
                                    {credits} Credits Available
                                </strong>
                            )}

                            {activeTenantId ? (
                                <>
                                    <span style={styles.tierBadge}>
                                        {profile.tenantName || `Workspace #${activeTenantId}`}
                                    </span>
                                    <span
                                        style={{
                                            ...styles.tierBadge,
                                            backgroundColor: isTopTier ? '#dcfce7' : '#e0e7ff',
                                            color: isTopTier ? '#15803d' : '#3730a3',
                                            fontWeight: 700,
                                        }}
                                    >
                                        {currentTier} TIER
                                    </span>
                                </>
                            ) : (
                                <span style={styles.tierBadge}>No Organization Yet</span>
                            )}
                        </div>

                        {activeTenantId && (
                            <div style={{ fontSize: '13px', color: '#475569', marginTop: '6px' }}>
                                Quotas:{' '}
                                <strong>
                                    {profile.tournamentCount ?? 0}/{limits.tournaments} Tournaments
                                </strong>{' '}
                                •{' '}
                                <strong>
                                    {profile.gameCount ?? 0}/{limits.games} Games
                                </strong>{' '}
                                •{' '}
                                <strong>
                                    {profile.matchCount ?? 0}/{limits.matches} Matches
                                </strong>
                            </div>
                        )}

                        {upgradeNotice && (
                            <div style={{ fontSize: '13px', color: '#15803d', fontWeight: 600, marginTop: '6px' }}>
                                ✓ {upgradeNotice}
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                        {(!activeTenantId || !isTopTier) && (
                            <button
                                type="button"
                                style={styles.secondaryBtn}
                                onClick={() => navigate('/creditspack')}
                            >
                                + Get Credits
                            </button>
                        )}

                        {activeTenantId && nextTier && (
                            <button
                                type="button"
                                style={styles.primaryBtn}
                                disabled={isUpgrading}
                                onClick={() => handleUpgradeClick(nextTier, nextUpgradeCost)}
                            >
                                {isUpgrading
                                    ? 'Upgrading...'
                                    : canUpgradeNext
                                        ? `Upgrade to ${nextTier} (${nextUpgradeCost} Credits)`
                                        : `Upgrade to ${nextTier} (${nextUpgradeCost} Credits)`}
                            </button>
                        )}

                        {activeTenantId && canJumpToAdvanced && (
                            <button
                                type="button"
                                style={styles.successBtn}
                                disabled={isUpgrading}
                                onClick={() => handleUpgradeClick('ADVANCED', 400)}
                            >
                                Upgrade to ADVANCED (400 Credits)
                            </button>
                        )}

                        {activeTenantId ? (
                            <button
                                type="button"
                                style={styles.primaryBtn}
                                onClick={() =>
                                    navigate(
                                        normalizedRole === 'SUPER_ADMIN'
                                            ? '/super-admin'
                                            : `/tenant/${activeTenantId}`
                                    )
                                }
                            >
                                Open My Workspace →
                            </button>
                        ) : (
                            <button
                                type="button"
                                style={styles.primaryBtn}
                                onClick={() => navigate('/create')}
                            >
                                + Create Organization (From 100 Credits)
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <UserProfilePage
                profile={profile}
                onUpdateProfile={handleUpdateProfile}
                onChangePassword={handleChangePassword}
            />
        </div>
    );
};