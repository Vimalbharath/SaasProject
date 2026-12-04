import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useGetPublicGames, useGetPublicTournaments, useGetApprovedTenants } from '@saas/api-client';
import { TenantItem } from './context/AuthContext';
import { HomeView } from './components/home/HomeView';
import { dashboardStyles as styles } from './styles/dashboardStyles';

export default function AppDashboard() {
    const { data: publicGames, isPending: isLoadingGames, refetch: refetchPublicGames } = useGetPublicGames();
    const { data: publicTournaments, isPending: isLoadingTournaments, refetch: refetchPublicTournaments } = useGetPublicTournaments();
    const { data: publicTenants, isPending: isLoadingTenants, refetch: fetchPublicTenants } = useGetApprovedTenants();

    return (
        <div style={styles.page}>
            <HomeView
                publicTenants={publicTenants?.data ?? []}
                isLoadingTenants={isLoadingTenants}
                onRefreshTenants={() => fetchPublicTenants()}
                publicGames={publicGames?.data ?? []}
                isLoadingGames={isLoadingGames}
                onRefreshGames={() => refetchPublicGames()}
                publicTournaments={publicTournaments?.data ?? []}
                isLoadingTournaments={isLoadingTournaments}
                onRefreshTournaments={() => refetchPublicTournaments()}
            />
        </div>
    );
}