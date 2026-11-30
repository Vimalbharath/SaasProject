import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

export interface TenantItem {
    id: number;
    name: string;
    tier: string;
    status: string;
}

export type ActiveView = 'HOME' | 'TENANT_PORTAL' | 'SUPER_ADMIN';

interface AuthContextValue {
    token: string;
    role: string;
    normalizedRole: string;
    tenantId: string;
    isAuthenticated: boolean;
    activeView: ActiveView;
    selectedTenant: TenantItem | null;
    showRegisterModal: boolean;
    setShowRegisterModal: React.Dispatch<React.SetStateAction<boolean>>;
    setActiveView: (view: ActiveView) => void;
    setTenantId: (id: string) => void;
    setSession: (token: string, role: string, tenantId?: number | null) => void;
    enterTenant: (tenant: TenantItem) => void;
    goHome: () => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const readStorage = (key: string): string => {
    const val = localStorage.getItem(key);
    if (!val || val === 'null' || val === 'undefined') {
        localStorage.removeItem(key);
        return '';
    }
    return val;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [token, setToken] = useState<string>(() => readStorage('token'));
    const [role, setRole] = useState<string>(() => readStorage('role'));
    const [tenantId, setTenantId] = useState<string>(() => readStorage('activeTenantId'));
    const [activeView, setActiveView] = useState<ActiveView>('HOME');
    const [selectedTenant, setSelectedTenant] = useState<TenantItem | null>(null);
    const [showRegisterModal, setShowRegisterModal] = useState(false);

    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
            delete axios.defaults.headers.common['Authorization'];
        }
    }, [token]);

    useEffect(() => {
        if (tenantId) {
            axios.defaults.headers.common['X-Tenant-ID'] = tenantId;
            localStorage.setItem('activeTenantId', tenantId);
        } else {
            delete axios.defaults.headers.common['X-Tenant-ID'];
            localStorage.removeItem('activeTenantId');
        }
    }, [tenantId]);

    const setSession = (newToken: string, newRole: string, newTenantId?: number | null) => {
        const cleanToken = newToken && newToken !== 'null' && newToken !== 'undefined' ? newToken : '';
        const cleanRole = newRole && newRole !== 'null' && newRole !== 'undefined' ? newRole : '';

        setToken(cleanToken);
        setRole(cleanRole);

        if (cleanToken) {
            localStorage.setItem('token', cleanToken);
        } else {
            localStorage.removeItem('token');
        }

        if (cleanRole) {
            localStorage.setItem('role', cleanRole);
        } else {
            localStorage.removeItem('role');
        }

        if (newTenantId != null) {
            const idStr = newTenantId.toString();
            setTenantId(idStr);
            localStorage.setItem('activeTenantId', idStr);
        } else {
            setTenantId('');
            localStorage.removeItem('activeTenantId');
        }
    };

    const enterTenant = (tenant: TenantItem) => {
        setSelectedTenant(tenant);
        setTenantId(tenant.id.toString());
        setActiveView('TENANT_PORTAL');
    };

    const goHome = () => {
        setSelectedTenant(null);
        setActiveView('HOME');
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('activeTenantId');
        sessionStorage.removeItem('data');
        delete axios.defaults.headers.common['Authorization'];
        delete axios.defaults.headers.common['X-Tenant-ID'];
        setToken('');
        setRole('');
        setTenantId('');
        setSelectedTenant(null);
        setActiveView('HOME');
    };

    const normalizedRole = role ? role.replace(/^ROLE_/i, '').toUpperCase() : '';
    const isAuthenticated = Boolean(token);

    return (
        <AuthContext.Provider
            value={{
                token,
                role,
                normalizedRole,
                tenantId,
                isAuthenticated,
                activeView,
                selectedTenant,
                showRegisterModal,
                setShowRegisterModal,
                setActiveView,
                setTenantId,
                setSession,
                enterTenant,
                goHome,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
};