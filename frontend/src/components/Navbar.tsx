import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardStyles as styles } from '../styles/dashboardStyles';

export const Navbar: React.FC = () => {
    const {
        isAuthenticated,
        normalizedRole,
        activeView,
        setActiveView,
        goHome,
        logout,
    } = useAuth();

    const navigate = useNavigate();

    const handleBrandClick = () => {
        goHome();
        navigate('/homepage');
    };

    const handleBackToDirectory = () => {
        goHome();
        navigate('/homepage');
    };

    const handleLogout = () => {
        logout();
        navigate('/homepage');
    };

    return (
        <nav style={styles.navbar}>
            <div style={styles.navInner}>
                <span
                    style={{ ...styles.brand, cursor: 'pointer' }}
                    onClick={handleBrandClick}
                >
                    🏆 ArenaFlow SaaS
                </span>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    {activeView !== 'HOME' && (
                        <button style={styles.secondaryBtn} onClick={handleBackToDirectory}>
                            ← Back to Directory
                        </button>
                    )}

                    {isAuthenticated && normalizedRole === 'SUPER_ADMIN' && (
                        <button
                            style={styles.secondaryBtn}
                            onClick={() => {
                                setActiveView('SUPER_ADMIN');
                                navigate('/super-admin');
                            }}
                        >
                            Super Admin Console
                        </button>
                    )}

                    {!isAuthenticated ? (
                        <>
                            <NavLink to="/login" style={styles.secondaryBtn}>
                                Login
                            </NavLink>
                            <NavLink to="/create" style={styles.primaryBtn}>
                                + Register Organization
                            </NavLink>
                        </>
                    ) : (
                        <button style={styles.dangerBtn} onClick={handleLogout}>
                            Log Out ({normalizedRole})
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
};