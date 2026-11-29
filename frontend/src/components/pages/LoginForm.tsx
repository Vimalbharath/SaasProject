import React, { useState } from 'react';
import { useLogin } from '@saas/api-client';
import { useAuth } from '../../context/AuthContext';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';


export const LoginForm: React.FC = () => {
    const {
        token,
        setSession
    } = useAuth();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const loginMutation = useLogin();



    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        loginMutation.mutate(
            { data: { username, password } },
            {
                onSuccess: (res: any) => {
                    const data = res.data || res;

                    alert(`Login Success .`);



                    setSession(data.token, data.role, data.tenantId);
                    setUsername('');
                    setPassword('');


                },
                onError: (err: any) => alert('Login failed: ' + (err.response?.data || err.message)),
            }
        );
    };

    return (
        <div style={styles.container}>


            <div style={{ ...styles.card, maxWidth: '440px', margin: '40px auto' }}>
                <h3 style={styles.sectionTitle}>Sign in </h3>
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
                    <button type="submit" style={{ ...styles.primaryBtn, width: '100%' }}>
                        Access  Workspace
                    </button>
                </form>
            </div>

        </div>
    );
};