import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardStyles as styles } from '../styles/dashboardStyles';

export const Navbar: React.FC = () => {
    const {
        isAuthenticated,
        normalizedRole,
        setActiveView,
        logout,
    } = useAuth();

    const navigate = useNavigate();

    const handleBrandClick = () => {
        setActiveView('HOME');
        navigate('/');
    };

    const handleMyWorkspace = () => {
        if (normalizedRole === 'SUPER_ADMIN') {
            navigate('/super-admin');
        } else {
            navigate('/tenant-admin');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav style={styles.navbar}>
            <div style={styles.navInner}>
                <span
                    style={{ ...styles.brand, cursor: 'pointer' }}
                    onClick={handleBrandClick}
                >
                    🏆 Tournament Recorder
                </span>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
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
                        <>
                            <button
                                style={styles.primaryBtn}
                                onClick={handleMyWorkspace}
                            >
                                My Workspace
                            </button>
                            <button
                                style={styles.dangerBtn}
                                onClick={handleLogout}
                            >
                                Log Out ({normalizedRole})
                            </button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};