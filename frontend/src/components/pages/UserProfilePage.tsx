import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

export interface MatchHistoryItem {
    matchId: number;
    tournamentTitle: string;
    gameTitle: string;
    userTeamName: string;
    opponentName: string;
    scoreSummary?: string;
    result: 'WON' | 'LOST' | 'DRAW' | 'UPCOMING';
    playedAt?: string;
}

export interface UserProfileData {
    id: number;
    fullName: string;
    username: string;
    email: string;
    avatarUrl?: string;
    joinedAt: string;
    role: string;
    tenantId?: number;
    tenantName?: string;
    matchHistory: MatchHistoryItem[];
}

interface Props {
    profile: UserProfileData;
    onUpdateProfile: (payload: { fullName: string; username: string; avatarUrl: string }) => Promise<void>;
    onChangePassword: (payload: { currentPassword: string; newPassword: string }) => Promise<void>;
}

export const UserProfilePage: React.FC<Props> = ({
    profile,
    onUpdateProfile,
    onChangePassword,
}) => {
    const navigate = useNavigate();
    const { normalizedRole, tenantId, selectedTenant } = useAuth();

    const [isEditing, setIsEditing] = useState(false);
    const [fullName, setFullName] = useState(profile.fullName || '');
    const [username, setUsername] = useState(profile.username || '');
    const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');
    const [savingProfile, setSavingProfile] = useState(false);

    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [passwordMsg, setPasswordMsg] = useState('');

    const effectiveRole = profile.role || normalizedRole;
    const activeTenantId = profile.tenantId ?? tenantId ?? selectedTenant?.id;
    const canAccessWorkspace =
        effectiveRole === 'TENANT_ADMIN' ||
        effectiveRole === 'ORGANIZER' ||
        effectiveRole === 'SUPER_ADMIN';

    const handleGoToWorkspace = () => {
        if (effectiveRole === 'SUPER_ADMIN') {
            navigate('/super-admin');
        } else if (effectiveRole === 'ORGANIZER') {
            navigate('/organizer');
        } else if (activeTenantId) {
            navigate(`/tenant/${activeTenantId}`);
        }
    };

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setSavingProfile(true);
        try {
            await onUpdateProfile({
                fullName: fullName.trim(),
                username: username.trim(),
                avatarUrl: avatarUrl.trim(),
            });
            setIsEditing(false);
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordMsg('');
        await onChangePassword({ currentPassword, newPassword });
        setCurrentPassword('');
        setNewPassword('');
        setPasswordMsg('Password updated successfully.');
        setShowPasswordForm(false);
    };

    const resultBadgeStyle = (result: MatchHistoryItem['result']): React.CSSProperties => {
        const palette: Record<MatchHistoryItem['result'], { bg: string; color: string }> = {
            WON: { bg: '#dcfce7', color: '#15803d' },
            LOST: { bg: '#fee2e2', color: '#b91c1c' },
            DRAW: { bg: '#fef3c7', color: '#b45309' },
            UPCOMING: { bg: '#e0f2fe', color: '#0369a1' },
        };
        return {
            backgroundColor: palette[result].bg,
            color: palette[result].color,
            fontSize: '11px',
            fontWeight: 700,
            padding: '4px 8px',
            borderRadius: '6px',
        };
    };

    const initials = (profile.fullName || profile.username || 'U')
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <div style={{ ...styles.container, paddingTop: '28px' }}>
            {/* Top Header + Conditional Workspace Link */}
            <div style={styles.tenantBanner}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                    {profile.avatarUrl ? (
                        <img
                            src={profile.avatarUrl}
                            alt={profile.fullName}
                            style={{
                                width: '64px',
                                height: '64px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: '2px solid #cbd5e1',
                            }}
                        />
                    ) : (
                        <div
                            style={{
                                width: '64px',
                                height: '64px',
                                borderRadius: '50%',
                                backgroundColor: '#1e3a8a',
                                color: '#ffffff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '22px',
                                fontWeight: 700,
                            }}
                        >
                            {initials}
                        </div>
                    )}

                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <h1 style={{ margin: 0, fontSize: '24px' }}>{profile.fullName}</h1>
                            <span style={styles.tierBadge}>{effectiveRole}</span>
                        </div>
                        <p style={styles.sectionSub}>
                            @{profile.username} • {profile.email} • Joined{' '}
                            {new Date(profile.joinedAt).toLocaleDateString()}
                        </p>
                    </div>
                </div>

                {canAccessWorkspace && (
                    <button type="button" style={styles.primaryBtn} onClick={handleGoToWorkspace}>
                        Open My Workspace {profile.tenantName ? `(${profile.tenantName})` : ''} →
                    </button>
                )}
            </div>

            {/* Account & Security Details */}
            <div style={styles.card}>
                <div style={styles.sectionHeader}>
                    <h3 style={{ margin: 0, fontSize: '17px' }}>Account Details & Security</h3>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                            type="button"
                            style={styles.secondaryBtn}
                            onClick={() => setIsEditing((prev) => !prev)}
                        >
                            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
                        </button>
                        <button
                            type="button"
                            style={styles.secondaryBtn}
                            onClick={() => setShowPasswordForm((prev) => !prev)}
                        >
                            Change Password
                        </button>
                    </div>
                </div>

                {!isEditing ? (
                    <div style={styles.formGrid}>
                        <div>
                            <span style={styles.label}>Full Name</span>
                            <div>{profile.fullName}</div>
                        </div>
                        <div>
                            <span style={styles.label}>Username</span>
                            <div>@{profile.username}</div>
                        </div>
                        <div>
                            <span style={styles.label}>Email Address</span>
                            <div>{profile.email}</div>
                        </div>
                        <div>
                            <span style={styles.label}>Password</span>
                            <div>••••••••••••</div>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSaveProfile} style={styles.formGrid}>
                        <div>
                            <label style={styles.label}>Full Name</label>
                            <input
                                style={styles.input}
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label style={styles.label}>Username</label>
                            <input
                                style={styles.input}
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={styles.label}>Avatar Image URL</label>
                            <input
                                style={styles.input}
                                placeholder="https://..."
                                value={avatarUrl}
                                onChange={(e) => setAvatarUrl(e.target.value)}
                            />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <button type="submit" style={styles.primaryBtn} disabled={savingProfile}>
                                {savingProfile ? 'Saving...' : 'Save Profile'}
                            </button>
                        </div>
                    </form>
                )}

                {showPasswordForm && (
                    <form
                        onSubmit={handlePasswordSubmit}
                        style={{
                            ...styles.formGrid,
                            marginTop: '20px',
                            paddingTop: '16px',
                            borderTop: '1px solid #e2e8f0',
                        }}
                    >
                        <div>
                            <label style={styles.label}>Current Password</label>
                            <input
                                type="password"
                                style={styles.input}
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label style={styles.label}>New Password</label>
                            <input
                                type="password"
                                minLength={8}
                                style={styles.input}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                            />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <button type="submit" style={styles.primaryBtn}>
                                Update Password
                            </button>
                        </div>
                    </form>
                )}

                {passwordMsg && (
                    <p style={{ color: '#15803d', fontSize: '13px', marginTop: '12px' }}>{passwordMsg}</p>
                )}
            </div>

            {/* Participation & Match Results History */}
            <div style={styles.card}>
                <h3 style={{ margin: '0 0 4px 0', fontSize: '17px' }}>
                    Participation & Match History ({profile.matchHistory.length})
                </h3>
                <p style={{ ...styles.sectionSub, marginBottom: '16px' }}>
                    Games you participated in across tournaments and their recorded results.
                </p>

                {profile.matchHistory.length === 0 ? (
                    <p style={styles.sectionSub}>No tournament matches recorded for your account yet.</p>
                ) : (
                    <div style={styles.grid}>
                        {profile.matchHistory.map((m) => (
                            <div key={m.matchId} style={styles.scoreCard}>
                                <div style={styles.cardTop}>
                                    <span style={styles.tierBadge}>{m.gameTitle}</span>
                                    <span style={resultBadgeStyle(m.result)}>{m.result}</span>
                                </div>
                                <h4 style={styles.gridCardTitle}>{m.tournamentTitle}</h4>
                                <p style={{ margin: '4px 0', fontSize: '14px', fontWeight: 600 }}>
                                    {m.userTeamName} vs {m.opponentName}
                                </p>
                                {m.scoreSummary && <div style={styles.scoreBox}>{m.scoreSummary}</div>}
                                {m.playedAt && (
                                    <p style={{ ...styles.sectionSub, marginTop: '8px' }}>
                                        {new Date(m.playedAt).toLocaleDateString()}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};