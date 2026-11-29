import React, { useState } from 'react';
import { useRegisterTenant } from '@saas/api-client';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';


export const RegOrgForm: React.FC = () => {

    const [regOrgName, setRegOrgName] = useState('');
    const [regTier, setRegTier] = useState('FREE');
    const [regUser, setRegUser] = useState('');
    const [regPass, setRegPass] = useState('');
    const registerMutation = useRegisterTenant();

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        registerMutation.mutate(
            { data: { organizationName: regOrgName, tier: regTier, username: regUser, password: regPass } },
            {
                onSuccess: () => {
                    alert('Registration submitted! Your workspace will appear on the directory once approved.');
                    setRegOrgName('');
                    setRegUser('');
                    setRegPass('');

                },
                onError: (err: any) => alert('Registration failed: ' + (err.response?.data || err.message)),
            }
        );
    };

    return (
        <div>


            <div style={styles.container}>

                <div style={styles.card}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={styles.sectionTitle}>Create New Organization Workspace</h3>

                        <NavLink to="/" style={styles.secondaryBtn}>
                            Close
                        </NavLink>

                    </div>
                    <form onSubmit={handleRegister} style={styles.formGrid}>
                        <div>
                            <label style={styles.label}>Organization / Club Name</label>
                            <input
                                style={styles.input}
                                placeholder="e.g., Chennai Super Strikers"
                                value={regOrgName}
                                onChange={(e) => setRegOrgName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label style={styles.label}>Plan Tier</label>
                            <select style={styles.input} value={regTier} onChange={(e) => setRegTier(e.target.value)}>
                                <option value="FREE">Free Tier</option>
                                <option value="PRO">Pro Tier</option>
                                <option value="ADVANCED">Advanced Tier</option>
                            </select>
                        </div>
                        <div>
                            <label style={styles.label}>Admin Username</label>
                            <input
                                style={styles.input}
                                value={regUser}
                                onChange={(e) => setRegUser(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label style={styles.label}>Admin Password</label>
                            <input
                                type="password"
                                style={styles.input}
                                value={regPass}
                                onChange={(e) => setRegPass(e.target.value)}
                                required
                            />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <button type="submit" style={styles.primaryBtn}>
                                Submit Registration
                            </button>
                        </div>
                    </form>
                </div>



            </div>
        </div>
    );
};