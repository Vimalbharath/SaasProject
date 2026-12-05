import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { UserProfilePage, UserProfileData } from './UserProfilePage';
import { CreditPacksGrid } from './CreditPacksGrid';
import { SkeletonCardGrid } from '../BackendStatusUI';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

interface CreditRequest {
    id: number;
    amount: number;
    status: string;
    requestedAt?: string;
}

export const UserProfilePageContainer: React.FC = () => {
    const { isAuthenticated, token, tenantId: authTenantId, normalizedRole } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const [profile, setProfile] = useState<(UserProfileData & { credits?: number; tenantId?: number | null; tenantName?: string | null }) | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Credit economy state
    const [userRequests, setUserRequests] = useState<CreditRequest[]>([]);
    const [isSubmittingCreditAction, setIsSubmittingCreditAction] = useState(false);

    const authHeaders = useMemo(
        () => (token ? { Authorization: `Bearer ${token}` } : undefined),
        [token]
    );

    const fetchProfile = useCallback(async () => {
        if (!token) return;
        setIsLoading(true);
        setError(null);
        try {
            const res = await axios.get('/api/me/profile', {
                headers: authHeaders,
            });
            setProfile({
                ...res.data,
                matchHistory: Array.isArray(res.data?.matchHistory) ? res.data.matchHistory : [],
            });
        } catch (err: any) {
            setError(err?.response?.data?.message || err?.message || 'Failed to load profile.');
        } finally {
            setIsLoading(false);
        }
    }, [token, authHeaders]);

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
        if (isAuthenticated && token) {
            fetchProfile();
            fetchCreditRequests();
        }
    }, [isAuthenticated, token]); // Fixed dependency array to depend directly on isAuthenticated and token

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    const handleUpdateProfile = async (payload: {
        fullName: string;
        username: string;
        avatarUrl: string;
    }) => {
        const res = await axios.put('/api/me/profile', payload, {
            headers: authHeaders,
        });
        setProfile((prev) =>
            prev
                ? {
                    ...prev,
                    ...res.data,
                    matchHistory: Array.isArray(res.data?.matchHistory)
                        ? res.data.matchHistory
                        : prev.matchHistory,
                }
                : null
        );
    };

    const handleChangePassword = async (payload: {
        currentPassword: string;
        newPassword: string;
    }) => {
        await axios.post('/api/me/change-password', payload, {
            headers: authHeaders,
        });
    };

    const handleClaimFreeCredits = async () => {
        setIsSubmittingCreditAction(true);
        try {
            await axios.post('/api/me/credits/claim-free', {}, { headers: authHeaders });
            await Promise.all([fetchProfile(), fetchCreditRequests()]);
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

    if (isLoading) {
        return (
            <div style={{ ...styles.container, paddingTop: '28px' }}>
                <SkeletonCardGrid count={3} gridStyle={styles.grid} />
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div style={{ ...styles.container, paddingTop: '28px' }}>
                <div style={styles.card}>
                    <h3 style={{ margin: '0 0 8px 0' }}>Unable to Load Profile</h3>
                    <p style={{ color: '#dc2626', fontSize: '14px' }}>{error}</p>
                    <button type="button" style={styles.primaryBtn} onClick={fetchProfile}>
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    const activeTenantId = profile.tenantId ?? authTenantId;
    const credits = typeof profile.credits === 'number' ? profile.credits : 0;
    const pendingRequest = userRequests.find((r) => r.status === 'PENDING');
    const freeCreditsClaimed = credits >= 100 || userRequests.some((r) => r.status === 'APPROVED' || r.status === 'CLAIMED');

    return (
        <div>
            <div style={{ ...styles.container, paddingTop: '24px', paddingBottom: 0 }}>
                <div style={styles.tenantBanner}>
                    <div>
                        <span style={styles.label}>Organization Workspace & Credits</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px', flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: '18px', color: '#0f172a' }}>
                                {credits} Credits Available
                            </strong>
                            {activeTenantId ? (
                                <span style={styles.tierBadge}>
                                    {profile.tenantName || `Workspace #${activeTenantId}`}
                                </span>
                            ) : (
                                <span style={styles.tierBadge}>No Organization Yet</span>
                            )}
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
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
                                + Create Organization (100 Credits)
                            </button>
                        )}
                    </div>
                </div>

                {/* Credit Economy Management Section */}
                <CreditPacksGrid
                    currentCredits={credits}
                    freeCreditsClaimed={freeCreditsClaimed}
                    hasPendingRequest={Boolean(pendingRequest)}
                    pendingAmount={pendingRequest?.amount}
                    isSubmitting={isSubmittingCreditAction}
                    onClaimFree={handleClaimFreeCredits}
                    onRequestPack={handleRequestCreditPack}
                />
            </div>

            <UserProfilePage
                profile={profile}
                onUpdateProfile={handleUpdateProfile}
                onChangePassword={handleChangePassword}
            />
        </div>
    );
};
