export type SubscriptionTier = 'free' | 'pro' | 'enterprise';
export interface TierLimits {
    monthlyTokens: number;
    maxAgents: number;
    vectorStorageGB: number;
}
export declare const PRICING_TIERS: Record<SubscriptionTier, TierLimits>;
export interface SubscriptionStatus {
    tenantId: string;
    tier: SubscriptionTier;
    status: 'active' | 'past_due' | 'canceled';
    currentPeriodEnd: Date;
}
export interface UsageQuota {
    tenantId: string;
    tier: SubscriptionTier;
    consumedTokens: number;
    activeAgents: number;
    storageUsedGB: number;
    limits: TierLimits;
}
