import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, TenantItem, useAuth } from './context/AuthContext';
import OrgAdminDashboard from './AppDashboard';
import App from './Vimal';
//import App from './routerdemo/App'

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <App />
            </AuthProvider>

        </QueryClientProvider>
    </React.StrictMode>
);