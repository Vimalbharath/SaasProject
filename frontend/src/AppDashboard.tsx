import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useGetPublicGames, useGetPublicTournaments, useGetApprovedTenants } from '@saas/api-client';
import { TenantItem } from './context/AuthContext';
import { HomeView } from './components/home/HomeView';
import { dashboardStyles as styles } from './styles/dashboardStyles';

export default function AppDashboard() {
    // const [publicTenants, setPublicTenants] = useState<TenantItem[]>([]);
    const { data: publicGames, refetch: refetchPublicGames } = useGetPublicGames();
    const { data: publicTournaments, refetch: refetchPublicTournaments } = useGetPublicTournaments();
    const { data: publicTenants, refetch: fetchPublicTenants } = useGetApprovedTenants();

    // const fetchPublicTenants = useCallback(async () => {
    //     try {
    //         const res = await axios.get('http://localhost:8080/api/public/tenants');
    //         setPublicTenants(res.data || []);
    //     } catch (err) {
    //         console.error('Failed to load public tenants', err);
    //     }
    // }, []);

    // useEffect(() => {
    //     fetchPublicTenants();
    // }, [fetchPublicTenants]);

    return (
        <div style={styles.page}>
            <HomeView
                publicTenants={publicTenants?.data}
                onRefreshTenants={fetchPublicTenants}
                publicGames={publicGames?.data}
                onRefreshGames={() => refetchPublicGames()}
                publicTournaments={publicTournaments?.data}
                onRefreshTournaments={() => refetchPublicTournaments()}
            />
        </div>
    );
}