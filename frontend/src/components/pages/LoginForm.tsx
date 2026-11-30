import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleCancel = () => {
        navigate('/homepage');
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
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
                    const cleanRole = (data.role || '').replace(/^ROLE_/i, '').toUpperCase();
                    const defaultTenantPath = data.tenantId ? `/tenant/${data.tenantId}` : '/tenant';

                    if (targetAfterLogin) {
                        navigate(targetAfterLogin, { replace: true });
                    } else if (cleanRole === 'SUPER_ADMIN') {
                        navigate('/super-admin', { replace: true });
                    } else if (cleanRole === 'ORGANIZER') {
                        navigate(data.tenantId ? `/organizer/${data.tenantId}` : '/organizer', { replace: true });
                    } else if (cleanRole === 'TENANT_ADMIN') {
                        navigate(defaultTenantPath, { replace: true });
                    } else {
                        navigate('/', { replace: true });
                    }
                },
                onError: (err: any) =>
                    alert('Login failed: ' + (err.response?.data?.message || err.response?.data || err.message)),
            }
        );
    };

    return (
        <div style={styles.container}>
            {!isAuthenticated ? (
                <div style={{ ...styles.card, maxWidth: '440px', margin: '40px auto' }}>
                    <h3 style={styles.sectionTitle}>Sign in</h3>
                    <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px' }}>
                        Enter your Tenant Admin or Organizer credentials.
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
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button
                                type="submit"
                                disabled={loginMutation.isPending}
                                style={{ ...styles.primaryBtn, flex: 1 }}
                            >
                                {loginMutation.isPending ? 'Signing in...' : 'Access Workspace'}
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
                </div>
            ) : (
                <div style={{ ...styles.card, maxWidth: '440px', margin: '40px auto' }}>
                    <h3 style={styles.sectionTitle}>Already logged in</h3>
                    <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px' }}>
                        Signed in as <strong>{normalizedRole || 'User'}</strong>.
                    </p>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                            type="button"
                            onClick={() => navigate('/homepage')}
                            style={styles.secondaryBtn}
                        >
                            Back to Home
                        </button>
                        <button
                            type="button"
                            onClick={logout}
                            style={styles.secondaryBtn}
                        >
                            Logout
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};