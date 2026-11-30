import React from 'react';
import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import OrgAdminDashboard from './AppDashboard';
import { RegOrgForm } from './components/pages/RegOrgForm';
import { LoginForm } from './components/pages/LoginForm';
//import App from './routerdemo/App'

function Layout() {
    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'sans-serif' }}>
            <Navbar />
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

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}