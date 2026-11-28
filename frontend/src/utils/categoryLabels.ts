export type GenderCategory = 'OPEN' | 'MALE' | 'FEMALE' | 'MIXED';

export interface TournamentLabelConfig {
    maleLabel?: string;
    femaleLabel?: string;
}

export function formatGenderLabel(
    category: GenderCategory | string | undefined,
    config?: TournamentLabelConfig
): string {
    const male = config?.maleLabel?.trim() || 'Men';
    const female = config?.femaleLabel?.trim() || 'Women';

    switch (category) {
        case 'MALE':
            return male;
        case 'FEMALE':
            return female;
        case 'MIXED':
            return 'Mixed';
        case 'OPEN':
        default:
            return 'Open (All)';
    }
}