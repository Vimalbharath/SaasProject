import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useLogin } from '@saas/api-client';
import { useAuth } from '../../context/AuthContext';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

export const LoginForm: React.FC = () => {
    const { isAuthenticated, normalizedRole, setSession, logout } = useAuth();
    const navigate = useNavigate();
    const loginMutation = useLogin();
    const location = useLocation();
    const state = location.state as { from?: { pathname: string }; tenant?: any } | null;
    const targetAfterLogin = state?.from?.pathname;

    const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

    // Login state
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    // Player registration state
    const [fullName, setFullName] = useState('');
    const [regUsername, setRegUsername] = useState('');
    const [email, setEmail] = useState('');
    const [avatarUrl, setAvatarUrl] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [isRegistering, setIsRegistering] = useState(false);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);

    const handleCancel = () => {
        navigate('/');
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setStatusMessage(null);
        loginMutation.mutate(
            { data: { username, password } },
            {
                onSuccess: (res: any) => {
                    const data = res?.data || res;
                    if (!data?.token) {
                        alert('Login failed: no token received');
                        return;
                    }
                    setSession(data.token, data.role, data.tenantId);
                    setUsername('');
                    setPassword('');

                    if (targetAfterLogin) {
                        navigate(targetAfterLogin, { replace: true });
                    } else {
                        navigate('/profile', { replace: true });
                    }
                },
                onError: (err: any) =>
                    alert(
                        'Login failed: ' +
                        (err.response?.data?.message || err.response?.data || err.message)
                    ),
            }
        );
    };

    const handleRegisterPlayer = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatusMessage(null);
        setIsRegistering(true);
        try {
            await axios.post('/api/public/register-user', {
                fullName: fullName.trim(),
                username: regUsername.trim(),
                email: email.trim() || undefined,
                avatarUrl: avatarUrl.trim() || undefined,
                password: regPassword,
            });

            setUsername(regUsername.trim());
            setPassword(regPassword);
            setFullName('');
            setRegUsername('');
            setEmail('');
            setAvatarUrl('');
            setRegPassword('');
            setMode('LOGIN');
            setStatusMessage('Player account created! Your username is pre-filled—click Sign In to continue.');
        } catch (err: any) {
            alert(
                'Registration failed: ' +
                (err?.response?.data?.message || err?.response?.data || err?.message)
            );
        } finally {
            setIsRegistering(false);
        }
    };

    return (
        <div style={styles.container}>
            {!isAuthenticated ? (
                <div style={{ ...styles.card, maxWidth: '460px', margin: '36px auto' }}>
                    {/* Mode Tabs */}
                    <div
                        style={{
                            display: 'flex',
                            gap: '8px',
                            marginBottom: '20px',
                            borderBottom: '1px solid #e2e8f0',
                            paddingBottom: '12px',
                        }}
                    >
                        <button
                            type="button"
                            style={{
                                ...(mode === 'LOGIN' ? styles.primaryBtn : styles.secondaryBtn),
                                flex: 1,
                            }}
                            onClick={() => {
                                setMode('LOGIN');
                                setStatusMessage(null);
                            }}
                        >
                            Sign In
                        </button>
                        <button
                            type="button"
                            style={{
                                ...(mode === 'REGISTER' ? styles.primaryBtn : styles.secondaryBtn),
                                flex: 1,
                            }}
                            onClick={() => {
                                setMode('REGISTER');
                                setStatusMessage(null);
                            }}
                        >
                            Create Account
                        </button>
                    </div>

                    {statusMessage && (
                        <div
                            style={{
                                backgroundColor: '#dcfce7',
                                color: '#15803d',
                                padding: '10px 12px',
                                borderRadius: '8px',
                                fontSize: '13px',
                                fontWeight: 600,
                                marginBottom: '16px',
                            }}
                        >
                            {statusMessage}
                        </div>
                    )}

                    {mode === 'LOGIN' ? (
                        <>
                            <h3 style={styles.sectionTitle}>Sign in</h3>
                            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px' }}>
                                Sign in as a Player, Organizer, or Tenant Admin to view your profile and match history.
                            </p>
                            <form onSubmit={handleLogin}>
                                <div style={{ marginBottom: '14px' }}>
                                    <label style={styles.label}>Username</label>
                                    <input
                                        style={styles.input}
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        required
                                    />
                                </div>
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={styles.label}>Password</label>
                                    <input
                                        type="password"
                                        style={styles.input}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>
                                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                    <button
                                        type="submit"
                                        disabled={loginMutation.isPending}
                                        style={{ ...styles.primaryBtn, flex: 1 }}
                                    >
                                        {loginMutation.isPending ? 'Signing in...' : 'Sign In'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        style={styles.secondaryBtn}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </>
                    ) : (
                        <>
                            <h3 style={styles.sectionTitle}>Create Player Account</h3>
                            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px' }}>
                                Register an individual account to track your tournament participation and match results.
                            </p>
                            <form onSubmit={handleRegisterPlayer}>
                                <div style={{ marginBottom: '14px' }}>
                                    <label style={styles.label}>Full Name *</label>
                                    <input
                                        style={styles.input}
                                        placeholder="e.g., Vimal Bharat"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        required
                                    />
                                </div>
                                <div style={{ marginBottom: '14px' }}>
                                    <label style={styles.label}>Username *</label>
                                    <input
                                        style={styles.input}
                                        placeholder="Choose a unique username"
                                        value={regUsername}
                                        onChange={(e) => setRegUsername(e.target.value)}
                                        required
                                    />
                                </div>
                                <div style={{ marginBottom: '14px' }}>
                                    <label style={styles.label}>Email (Optional)</label>
                                    <input
                                        type="email"
                                        style={styles.input}
                                        placeholder="player@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                                <div style={{ marginBottom: '14px' }}>
                                    <label style={styles.label}>Avatar URL (Optional)</label>
                                    <input
                                        type="url"
                                        style={styles.input}
                                        placeholder="https://..."
                                        value={avatarUrl}
                                        onChange={(e) => setAvatarUrl(e.target.value)}
                                    />
                                </div>
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={styles.label}>Password *</label>
                                    <input
                                        type="password"
                                        minLength={6}
                                        style={styles.input}
                                        placeholder="At least 6 characters"
                                        value={regPassword}
                                        onChange={(e) => setRegPassword(e.target.value)}
                                        required
                                    />
                                </div>
                                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                    <button
                                        type="submit"
                                        disabled={isRegistering}
                                        style={{ ...styles.primaryBtn, flex: 1 }}
                                    >
                                        {isRegistering ? 'Creating Account...' : 'Create Account'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        style={styles.secondaryBtn}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </>
                    )}
                </div>
            ) : (
                <div style={{ ...styles.card, maxWidth: '440px', margin: '40px auto' }}>
                    <h3 style={styles.sectionTitle}>Already logged in</h3>
                    <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px' }}>
                        Signed in as <strong>{normalizedRole || 'User'}</strong>.
                    </p>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button
                            type="button"
                            onClick={() => navigate('/profile')}
                            style={styles.primaryBtn}
                        >
                            Go to My Profile
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate('/')}
                            style={styles.secondaryBtn}
                        >
                            Home
                        </button>
                        <button
                            type="button"
                            onClick={logout}
                            style={styles.dangerBtn}
                        >
                            Logout
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};