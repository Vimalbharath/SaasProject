import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { TenantAdminPanel } from './TenantAdminPanel';
import { OrganizerScorePanel } from './OrganiserScorePanel';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';
import { useParams } from 'react-router-dom';

interface Props {
    onPublicGamesRefresh?: () => void;
}

export const TenantPortalView: React.FC<Props> = ({ onPublicGamesRefresh }) => {
    const {
        normalizedRole,
        selectedTenant,
        tenantId,
        isAuthenticated,
    } = useAuth();
    const location = useLocation();

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }


    const { tenantId: urlTenantId } = useParams<{ tenantId: string }>();
    const activeTenantId = selectedTenant?.id ?? (urlTenantId ? Number(urlTenantId) : tenantId);

    return (
        <div style={styles.container}>
            <div style={styles.tenantBanner}>
                <div>
                    <span style={styles.tierBadge}>
                        {selectedTenant?.tier || normalizedRole} WORKSPACE
                    </span>
                    <h1 style={{ margin: '8px 0 0 0', fontSize: '28px', color: '#0f172a' }}>
                        {selectedTenant?.name || `Organization #${activeTenantId}`}
                    </h1>
                </div>
                <span style={{ color: '#475569', fontSize: '14px' }}>
                    Isolated Tenant Portal • ID #{activeTenantId}
                </span>
            </div>

            <div>
                {normalizedRole === 'TENANT_ADMIN' && <TenantAdminPanel />}
                {normalizedRole === 'ORGANIZER' && (
                    <OrganizerScorePanel
                        onScoreOrVisibilityChange={onPublicGamesRefresh ?? (() => { })}
                    />
                )}
            </div>
        </div>
    );
};