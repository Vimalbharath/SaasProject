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

    const navLinkBase: React.CSSProperties = {
        textDecoration: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        whiteSpace: 'nowrap',
    };

    const showWorkspaceButton =
        normalizedRole === 'SUPER_ADMIN' ||
        normalizedRole === 'ORGANIZER' ||
        normalizedRole === 'TENANT_ADMIN';

    return (
        <nav style={styles.navbar}>
            <div style={styles.navInner}>
                <span
                    style={{ ...styles.brand, cursor: 'pointer', whiteSpace: 'nowrap' }}
                    onClick={handleBrandClick}
                >
                    🏆 Tournament Recorder
                </span>

                <div
                    style={{
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                    }}
                >
                    {!isAuthenticated ? (
                        <>
                            <NavLink
                                to="/login"
                                style={{ ...styles.secondaryBtn, ...navLinkBase }}
                            >
                                Login
                            </NavLink>
                            <NavLink
                                to="/create"
                                style={{ ...styles.primaryBtn, ...navLinkBase }}
                            >
                                + Create Account
                            </NavLink>
                        </>
                    ) : (
                        <>
                            <NavLink
                                to="/profile"
                                style={{ ...styles.secondaryBtn, ...navLinkBase }}
                            >
                                My Profile
                            </NavLink>
                            {showWorkspaceButton && (
                                <button
                                    style={{ ...styles.primaryBtn, whiteSpace: 'nowrap' }}
                                    onClick={handleMyWorkspace}
                                >
                                    My Workspace
                                </button>
                            )}
                            <button
                                style={{ ...styles.dangerBtn, whiteSpace: 'nowrap' }}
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