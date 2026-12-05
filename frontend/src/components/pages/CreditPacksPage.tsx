import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useQueryClient } from '@tanstack/react-query';
import { useGetMyProfile, getGetMyProfileQueryKey } from '@saas/api-client';
import { useAuth } from '../../context/AuthContext';
import { CreditPacksGrid } from './CreditPacksGrid';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

interface MyCreditRequest {
    id: number;
    amount: number;
    status: 'PENDING' | 'APPROVED' | 'REJECTED' | string;
    requestedAt?: string;
}

export const CreditPacksPage: React.FC = () => {
    const { isAuthenticated, token } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const queryClient = useQueryClient();

    const [myRequests, setMyRequests] = useState<MyCreditRequest[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const {
        data: profileRes,
        isLoading: isLoadingProfile,
        refetch: refetchProfile,
    } = useGetMyProfile({
        query: { enabled: isAuthenticated },
    });

    const authHeaders = useMemo(
        () => (token ? { Authorization: `Bearer ${token}` } : undefined),
        [token]
    );

    const fetchMyRequests = useCallback(async () => {
        if (!token) return;
        try {
            const res = await axios.get('/api/me/credit-requests', { headers: authHeaders });
            setMyRequests(Array.isArray(res.data) ? res.data : []);
        } catch {
            setMyRequests([]);
        }
    }, [token, authHeaders]);

    useEffect(() => {
        if (isAuthenticated) {
            fetchMyRequests();
        }
    }, [isAuthenticated, fetchMyRequests]);

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    const profile: any = profileRes?.data ?? profileRes;
    const currentCredits = typeof profile?.credits === 'number' ? profile.credits : 0;
    const freeCreditsClaimed = Boolean(profile?.freeCreditsClaimed);

    const pendingRequest = myRequests.find((r) => r.status === 'PENDING');
    const hasPendingRequest = Boolean(pendingRequest);

    const handleClaimFree = async () => {
        setIsSubmitting(true);
        setFeedback(null);
        try {
            await axios.post('/api/me/credits/claim-free', {}, { headers: authHeaders });
            await Promise.all([
                refetchProfile(),
                queryClient.invalidateQueries({ queryKey: getGetMyProfileQueryKey() }),
            ]);
            setFeedback({
                type: 'success',
                text: '100 free credits added to your balance! You can now create an organization workspace.',
            });
        } catch (err: any) {
            setFeedback({
                type: 'error',
                text: err?.response?.data?.message || 'Could not claim free credits.',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRequestPack = async (amount: 100 | 300 | 500) => {
        setIsSubmitting(true);
        setFeedback(null);
        try {
            await axios.post('/api/me/credit-requests', { amount }, { headers: authHeaders });
            await fetchMyRequests();
            setFeedback({
                type: 'success',
                text: `Request for +${amount} credits submitted. Waiting for Super Admin approval.`,
            });
        } catch (err: any) {
            setFeedback({
                type: 'error',
                text: err?.response?.data?.message || 'Could not submit credit request.',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={{ ...styles.container, paddingTop: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={styles.tenantBanner}>
                <div>
                    <strong style={{ fontSize: '18px', color: '#0f172a' }}>Credit Center</strong>
                    <p style={{ ...styles.sectionSub, margin: '4px 0 0 0' }}>
                        Claim your one-time 100 free credits or request 100, 300, or 500 credits. Each workspace costs 100 credits.
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {!profile?.tenantId && currentCredits >= 100 && (
                        <button
                            type="button"
                            style={styles.successBtn}
                            onClick={() => navigate('/create')}
                        >
                            Create Organization (100 Credits) →
                        </button>
                    )}
                    <button
                        type="button"
                        style={styles.secondaryBtn}
                        onClick={() => navigate('/profile')}
                    >
                        Back to Profile
                    </button>
                </div>
            </div>

            {feedback && (
                <div
                    style={{
                        ...styles.card,
                        padding: '12px 16px',
                        borderColor: feedback.type === 'success' ? '#bbf7d0' : '#fecaca',
                        backgroundColor: feedback.type === 'success' ? '#f0fdf4' : '#fef2f2',
                        color: feedback.type === 'success' ? '#15803d' : '#b91c1c',
                        fontSize: '14px',
                        fontWeight: 600,
                    }}
                >
                    {feedback.text}
                </div>
            )}

            {isLoadingProfile ? (
                <div style={styles.card}>
                    <p style={styles.sectionSub}>Loading credit balance...</p>
                </div>
            ) : (
                <CreditPacksGrid
                    currentCredits={currentCredits}
                    freeCreditsClaimed={freeCreditsClaimed}
                    hasPendingRequest={hasPendingRequest}
                    pendingAmount={pendingRequest?.amount}
                    isSubmitting={isSubmitting}
                    onClaimFree={handleClaimFree}
                    onRequestPack={handleRequestPack}
                />
            )}

            {/* Recent Credit Request History */}
            {myRequests.length > 0 && (
                <div style={styles.card}>
                    <h4 style={{ margin: '0 0 12px 0' }}>Your Credit Requests</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {myRequests.map((req) => (
                            <div
                                key={req.id}
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '10px 12px',
                                    borderRadius: '8px',
                                    backgroundColor: '#f8fafc',
                                    border: '1px solid #e2e8f0',
                                }}
                            >
                                <span style={{ fontWeight: 600, fontSize: '14px' }}>
                                    +{req.amount} Credits
                                </span>
                                <span style={styles.tierBadge}>{req.status}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};