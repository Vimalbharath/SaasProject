import React, { useEffect, useState } from 'react';
import { dashboardStyles as styles } from '../../styles/dashboardStyles';

export type CreditPackAmount = 100 | 200 | 400;
export type CreditPackId =
    | 'FREE_100'
    | 'PACK_100'
    | 'PACK_200'
    | 'PACK_300'
    | 'PACK_400'
    | 'PACK_500';

interface CreditPackOption {
    id: CreditPackId;
    amount: CreditPackAmount;
    title: string;
    badge: string;
    description: string;
    isFree?: boolean;
}

const CREDIT_PACK_OPTIONS: CreditPackOption[] = [
    {
        id: 'FREE_100',
        amount: 100,
        title: '100 Free Credits',
        badge: 'FREE • ONE-TIME',
        description: 'Instant starter grant — enough to launch a BASIC.',
        isFree: true,
    },
    {
        id: 'PACK_200',
        amount: 200,
        title: '200 Credits',
        badge: 'UPGRADE PACK',
        description: '+200 credits — One tier up.',
    },

    {
        id: 'PACK_400',
        amount: 400,
        title: '400 Credits',
        badge: 'FAST-TRACK',
        description: '+400 credits — Jump to ADVANCED tier.',
    },

];

interface CreditPacksGridProps {
    currentCredits: number;
    freeCreditsClaimed: boolean;
    hasPendingRequest: boolean;
    pendingAmount?: number;
    isSubmitting: boolean;
    onClaimFree: () => Promise<void>;
    onRequestPack: (amount: CreditPackAmount) => Promise<void>;
}

export const CreditPacksGrid: React.FC<CreditPacksGridProps> = ({
    currentCredits,
    freeCreditsClaimed,
    hasPendingRequest,
    pendingAmount,
    isSubmitting,
    onClaimFree,
    onRequestPack,
}) => {
    const [selectedPackId, setSelectedPackId] = useState<CreditPackId>(
        freeCreditsClaimed ? 'PACK_200' : 'FREE_100'
    );

    useEffect(() => {
        if (freeCreditsClaimed && selectedPackId === 'FREE_100') {
            setSelectedPackId('PACK_200');
        }
    }, [freeCreditsClaimed, selectedPackId]);

    const selectedPack =
        CREDIT_PACK_OPTIONS.find((p) => p.id === selectedPackId) ??
        (freeCreditsClaimed ? CREDIT_PACK_OPTIONS[2] : CREDIT_PACK_OPTIONS[0]);

    const isFreeOption = Boolean(selectedPack.isFree);
    const isActionDisabled =
        isSubmitting ||
        (isFreeOption ? freeCreditsClaimed : hasPendingRequest);

    const handleConfirm = async () => {
        if (isActionDisabled) return;
        if (isFreeOption) {
            await onClaimFree();
            setSelectedPackId('PACK_200');
        } else {
            await onRequestPack(selectedPack.amount);
        }
    };

    const cardStyle = (opt: CreditPackOption, selected: boolean): React.CSSProperties => {
        const disabled = Boolean(opt.isFree && freeCreditsClaimed);
        return {
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '8px',
            padding: '16px',
            borderRadius: '12px',
            border: selected ? '2px solid #2563eb' : '1px solid #cbd5e1',
            backgroundColor: disabled ? '#f8fafc' : selected ? '#eff6ff' : '#ffffff',
            opacity: disabled ? 0.65 : 1,
            cursor: disabled ? 'not-allowed' : 'pointer',
            textAlign: 'left',
            transition: 'all 0.15s ease',
        };
    };

    return (
        <div style={styles.card}>
            <div style={styles.sectionHeader}>
                <div>
                    <h3 style={{ margin: 0, fontSize: '17px' }}>Credits & Tier Packs</h3>
                    <p style={{ ...styles.sectionSub, margin: '4px 0 0 0' }}>
                        Tier thresholds: <strong>BASIC = 100</strong> • <strong>INTERMEDIATE = 300</strong> (+200) • <strong>ADVANCED = 500</strong> (+400 from 100).
                    </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span
                        style={{
                            ...styles.tierBadge,
                            backgroundColor: '#dcfce7',
                            color: '#15803d',
                            fontSize: '13px',
                            padding: '6px 12px',
                        }}
                    >
                        Balance: {currentCredits} Credits
                    </span>
                    {hasPendingRequest && (
                        <span
                            style={{
                                ...styles.tierBadge,
                                backgroundColor: '#fef3c7',
                                color: '#b45309',
                                fontSize: '12px',
                                padding: '6px 10px',
                            }}
                        >
                            Pending Approval: +{pendingAmount} Credits
                        </span>
                    )}
                </div>
            </div>

            <div style={styles.grid}>
                {CREDIT_PACK_OPTIONS.map((opt) => {
                    const isSelected = opt.id === selectedPackId;
                    const isClaimed = Boolean(opt.isFree && freeCreditsClaimed);

                    return (
                        <button
                            key={opt.id}
                            type="button"
                            disabled={isClaimed || isSubmitting}
                            onClick={() => setSelectedPackId(opt.id)}
                            style={cardStyle(opt, isSelected)}
                        >
                            <div>
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        gap: '8px',
                                        marginBottom: '8px',
                                    }}
                                >
                                    <span
                                        style={{
                                            ...styles.tierBadge,
                                            backgroundColor: opt.isFree
                                                ? isClaimed
                                                    ? '#e2e8f0'
                                                    : '#dcfce7'
                                                : '#e0e7ff',
                                            color: opt.isFree
                                                ? isClaimed
                                                    ? '#64748b'
                                                    : '#15803d'
                                                : '#3730a3',
                                        }}
                                    >
                                        {isClaimed ? 'CLAIMED' : opt.badge}
                                    </span>

                                    {isSelected && !isClaimed && (
                                        <span style={{ fontSize: '12px', fontWeight: 700, color: '#2563eb' }}>
                                            ✓ Selected
                                        </span>
                                    )}
                                </div>

                                <div style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                                    {opt.title}
                                </div>
                                <p style={{ ...styles.sectionSub, margin: '6px 0 0 0', fontSize: '13px' }}>
                                    {opt.description}
                                </p>
                            </div>

                            <div
                                style={{
                                    marginTop: '10px',
                                    paddingTop: '8px',
                                    borderTop: '1px solid #e2e8f0',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    color: opt.isFree ? '#15803d' : '#475569',
                                }}
                            >
                                {opt.isFree
                                    ? isClaimed
                                        ? 'Already claimed on this account'
                                        : 'Instant credit — no approval needed'
                                    : 'Requires Super Admin approval'}
                            </div>
                        </button>
                    );
                })}
            </div>

            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                    marginTop: '16px',
                    paddingTop: '14px',
                    borderTop: '1px solid #e2e8f0',
                }}
            >
                <span style={{ fontSize: '13px', color: '#475569' }}>
                    {isFreeOption
                        ? freeCreditsClaimed
                            ? 'One-time free credits already claimed. Select 100–500 to request more.'
                            : 'Ready to claim 100 Free Credits immediately.'
                        : hasPendingRequest
                            ? `Your request for +${pendingAmount} credits is awaiting Super Admin approval.`
                            : `Selected: +${selectedPack.amount} Credits (projected balance: ${currentCredits + selectedPack.amount}).`}
                </span>

                <button
                    type="button"
                    style={isFreeOption ? styles.successBtn : styles.primaryBtn}
                    disabled={isActionDisabled}
                    onClick={handleConfirm}
                >
                    {isSubmitting
                        ? 'Processing...'
                        : isFreeOption
                            ? freeCreditsClaimed
                                ? 'Free Credits Claimed'
                                : 'Claim 100 Free Credits Now'
                            : `Request +${selectedPack.amount} Credits`}
                </button>
            </div>
        </div>
    );
};