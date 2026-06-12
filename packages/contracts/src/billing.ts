export type SubscriptionTier = 'free' | 'pro' | 'enterprise';

export interface TierLimits {
  monthlyTokens: number;
  maxAgents: number;
  vectorStorageGB: number;
}

export const PRICING_TIERS: Record<SubscriptionTier, TierLimits> = {
  free: {
    monthlyTokens: 1_000_000,
    maxAgents: 3,
    vectorStorageGB: 1,
  },
  pro: {
    monthlyTokens: 50_000_000,
    maxAgents: 50,
    vectorStorageGB: 20,
  },
  enterprise: {
    monthlyTokens: Infinity,
    maxAgents: Infinity,
    vectorStorageGB: Infinity,
  },
};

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
