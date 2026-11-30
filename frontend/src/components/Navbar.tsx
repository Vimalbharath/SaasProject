import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardStyles as styles } from '../styles/dashboardStyles';

export const Navbar: React.FC = () => {
    const {
        isAuthenticated,
        normalizedRole,
        tenantId,
        selectedTenant,
        logout,
    } = useAuth();

    const navigate = useNavigate();

    const handleBrandClick = () => {
        navigate('/');
    };

    const handleMyWorkspace = () => {
        const activeId = tenantId ?? selectedTenant?.id;

        if (normalizedRole === 'SUPER_ADMIN') {
            navigate('/super-admin');
        } else if (normalizedRole === 'ORGANIZER') {
            navigate(activeId ? `/organizer/${activeId}` : '/organizer');
        } else {
            navigate(activeId ? `/tenant/${activeId}` : '/tenant');
        }
    };

    const handleLogout = () => {
        navigate('/', { replace: true });
        logout();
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