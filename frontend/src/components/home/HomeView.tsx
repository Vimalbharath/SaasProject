import React, { useState } from 'react';
import { useRegisterTenant } from '@saas/api-client';
import { TenantItem, useAuth } from '../../context/AuthContext';
import { ScrollFeatureBanners } from './ScrollFeatureBanners';
import { TenantDirectoryGrid } from './TenantDirectoryGrid';
import { PublicGamesGrid } from './PublicGamesGrid';
import { PublicTournamentsGrid } from './PublicTournamentsGrid';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';
import { NavLink, Link } from 'react-router-dom';

interface Props {
    publicTenants: TenantItem[];
    onRefreshTenants: () => void;
    publicGames: any;
    onRefreshGames: () => void;
    publicTournaments: any;
    onRefreshTournaments: () => void;
}

export const HomeView: React.FC<Props> = ({
    publicTenants,
    onRefreshTenants,
    publicGames,
    onRefreshGames,
    publicTournaments,
    onRefreshTournaments
}) => {


    return (
        <div>
            <section style={styles.hero}>
                <div style={styles.container}>
                    <span style={styles.heroPill}>MULTI-TENANT TOURNAMENT ENGINE</span>
                    <h1 style={styles.heroTitle}>Run Leagues, Live Scoreboards & Clubs in One Place.</h1>
                    <p style={styles.heroSubtitle}>
                        Launch an isolated workspace for your sports club, assign match organizers, and broadcast
                        real-time scores to fans everywhere.
                    </p>
                    <div style={styles.heroActions}>

                        <NavLink to="/create" style={styles.heroPrimaryBtn}>
                            Launch Your Club Workspace
                        </NavLink>

                        <a href="#live-scores" style={styles.heroSecondaryBtn}>
                            Explore Public Tournaments ↓
                        </a>
                    </div>
                </div>
            </section>

            <div style={styles.container}>

                <ScrollFeatureBanners />
                <TenantDirectoryGrid tenants={publicTenants} onRefresh={onRefreshTenants} />
                {/* <PublicGamesGrid games={publicGames} onRefresh={onRefreshGames} /> */}
                <PublicTournamentsGrid tournaments={publicTournaments} onRefresh={onRefreshTournaments} />
            </div>
        </div>
    );
};