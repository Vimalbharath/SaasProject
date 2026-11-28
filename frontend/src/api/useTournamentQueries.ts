import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export interface TournamentDTO {
    id: number;
    name: string;
    competitorScope: 'TOURNAMENT_LEVEL' | 'EVENT_LEVEL';
    standingsMode: 'PER_EVENT' | 'TOURNAMENT_ROLLUP';
    maleLabel: string;
    femaleLabel: string;
}

export interface CreateTournamentPayload {
    name: string;
    competitorScope: 'TOURNAMENT_LEVEL' | 'EVENT_LEVEL';
    standingsMode: 'PER_EVENT' | 'TOURNAMENT_ROLLUP';
    maleLabel: string;
    femaleLabel: string;
}

export interface CreateDivisionPayload {
    name: string;
    parentId: number | null;
}

export interface CreateEventPayload {
    title: string;
    participationType: 'TEAM' | 'SOLO';
    genderCategory: 'OPEN' | 'MALE' | 'FEMALE' | 'MIXED';
    squadSize: number;
    substituteLimit: number;
    winPoints: number;
    divisionId: number | null;
    cloneToDirectChildren: boolean;
}

export interface CreateCompetitorPayload {
    name: string;
    gender: string | null;
    eventId: number | null;
    divisionId: number | null;
}

export interface CreateMatchPayload {
    title: string;
    scheduledAt: string | null;
    venue: string | null;
    isPublic: boolean;
    eventId: number | null;
    competitorAId: number | null;
    competitorBId: number | null;
}

const API_BASE = 'http://localhost:8080/api/tournaments';

export const tournamentKeys = {
    all: (tenantId: string) => ['tournaments', tenantId] as const,
    divisions: (tenantId: string, tournamentId: number) =>
        ['tournaments', tenantId, tournamentId, 'divisions'] as const,
    events: (tenantId: string, tournamentId: number) =>
        ['tournaments', tenantId, tournamentId, 'events'] as const,
    competitors: (tenantId: string, tournamentId: number) =>
        ['tournaments', tenantId, tournamentId, 'competitors'] as const,
    matches: (tenantId: string, tournamentId: number) =>
        ['tournaments', tenantId, tournamentId, 'matches'] as const,
};

export function useTournamentsQuery() {
    const { tenantId } = useAuth();
    return useQuery<TournamentDTO[]>({
        queryKey: tournamentKeys.all(tenantId),
        queryFn: async () => {
            const res = await axios.get(API_BASE);
            return res.data || [];
        },
        enabled: Boolean(tenantId),
    });
}

export function useCreateTournamentMutation() {
    const { tenantId } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (payload: CreateTournamentPayload) => {
            const res = await axios.post(API_BASE, payload);
            return res.data as TournamentDTO;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: tournamentKeys.all(tenantId) });
        },
    });
}

export function useTournamentDetailsQueries(tournamentId: number | null) {
    const { tenantId } = useAuth();
    const enabled = Boolean(tenantId && tournamentId);
    const id = tournamentId ?? 0;

    const divisionsQuery = useQuery<any[]>({
        queryKey: tournamentKeys.divisions(tenantId, id),
        queryFn: async () => (await axios.get(`${API_BASE}/${id}/divisions`)).data || [],
        enabled,
    });

    const eventsQuery = useQuery<any[]>({
        queryKey: tournamentKeys.events(tenantId, id),
        queryFn: async () => (await axios.get(`${API_BASE}/${id}/events`)).data || [],
        enabled,
    });

    const competitorsQuery = useQuery<any[]>({
        queryKey: tournamentKeys.competitors(tenantId, id),
        queryFn: async () => (await axios.get(`${API_BASE}/${id}/competitors`)).data || [],
        enabled,
    });

    const matchesQuery = useQuery<any[]>({
        queryKey: tournamentKeys.matches(tenantId, id),
        queryFn: async () => (await axios.get(`${API_BASE}/${id}/matches`)).data || [],
        enabled,
    });

    return { divisionsQuery, eventsQuery, competitorsQuery, matchesQuery };
}

export function useCreateDivisionMutation(tournamentId: number) {
    const { tenantId } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (payload: CreateDivisionPayload) => {
            const res = await axios.post(`${API_BASE}/${tournamentId}/divisions`, payload);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: tournamentKeys.divisions(tenantId, tournamentId),
            });
        },
    });
}

export function useCreateEventMutation(tournamentId: number) {
    const { tenantId } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (payload: CreateEventPayload) => {
            const res = await axios.post(`${API_BASE}/${tournamentId}/events`, payload);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: tournamentKeys.events(tenantId, tournamentId),
            });
        },
    });
}

export function useCreateCompetitorMutation(tournamentId: number) {
    const { tenantId } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (payload: CreateCompetitorPayload) => {
            const res = await axios.post(`${API_BASE}/${tournamentId}/competitors`, payload);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: tournamentKeys.competitors(tenantId, tournamentId),
            });
        },
    });
}

export function useCreateMatchMutation(tournamentId: number) {
    const { tenantId } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (payload: CreateMatchPayload) => {
            const res = await axios.post(`${API_BASE}/${tournamentId}/matches`, payload);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: tournamentKeys.matches(tenantId, tournamentId),
            });
        },
    });
}