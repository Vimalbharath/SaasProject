import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { UserProfilePage, UserProfileData } from './UserProfilePage';
import { SkeletonCardGrid } from '../BackendStatusUI';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

export const UserProfilePageContainer: React.FC = () => {
    const { isAuthenticated, token, tenantId: authTenantId, normalizedRole } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const [profile, setProfile] = useState<(UserProfileData & { credits?: number; tenantId?: number | null; tenantName?: string | null }) | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const authHeaders = token ? { Authorization: `Bearer ${token}` } : undefined;

    const fetchProfile = async () => {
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
    };

    useEffect(() => {
        if (isAuthenticated) {
            fetchProfile();
        }
    }, [isAuthenticated]);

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
            </div>

            <UserProfilePage
                profile={profile}
                onUpdateProfile={handleUpdateProfile}
                onChangePassword={handleChangePassword}
            />
        </div>
    );
};