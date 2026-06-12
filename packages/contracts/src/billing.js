export const PRICING_TIERS = {
    free: {
        monthlyTokens: 1000000,
        maxAgents: 3,
        vectorStorageGB: 1,
    },
    pro: {
        monthlyTokens: 50000000,
        maxAgents: 50,
        vectorStorageGB: 20,
    },
    enterprise: {
        monthlyTokens: Infinity,
        maxAgents: Infinity,
        vectorStorageGB: Infinity,
    },
};
