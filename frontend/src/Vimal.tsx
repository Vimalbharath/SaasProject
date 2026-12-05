import React from 'react';
import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import OrgAdminDashboard from './AppDashboard';
import { RegOrgForm } from './components/pages/RegOrgForm';
import { LoginForm } from './components/pages/LoginForm';
import { PublicTournamentDetailsPage } from './components/home/PublicTournamentDetailsPage';
import { SuperAdminPanel } from './components/admin/SuperAdminPanel';
import { TenantPortalView } from './components/tenant/TenantPortalView';
import { BackendWakeBanner } from './components/BackendStatusUI';
import { CreateTournamentPage } from './components/pages/CreateTournamentPage';
import { CreateGamePage } from './components/pages/CreateGamePage';
import { UserProfilePageContainer } from './components/pages/UserProfilePageContainer';
import { CreditPacksPage } from './components/pages/CreditPacksPage';

function Layout() {
    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'sans-serif' }}>
            <Navbar />
            <BackendWakeBanner />
            <main>
                <Outlet />
            </main>
        </div>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Layout />}>
                    <Route path="/" element={<OrgAdminDashboard />} />
                    <Route path="/create" element={<RegOrgForm />} />
                    <Route path="/login" element={<LoginForm />} />
                    <Route path="/tenant/:tenantId" element={<TenantPortalView />} />
                    <Route path="/tenant/:tenantId/tournaments/new" element={<CreateTournamentPage />} />
                    <Route path="/tournaments/new" element={<CreateTournamentPage />} />
                    <Route path="/tournaments/:tournamentId/games/new" element={<CreateGamePage />} />
                    <Route path="/organizer" element={<TenantPortalView />} />
                    <Route path="/super-admin" element={<SuperAdminPanel />} />
                    <Route path="/profile" element={<UserProfilePageContainer />} />
                    <Route path="/tournaments/:tournamentId" element={<PublicTournamentDetailsPage />} />
                    <Route path="/creditspack" element={<CreditPacksPage />} />

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}