import { UsageStats, BillingTier } from '../types/index.js';
import { computeBilling } from '@eco/compute'; // Mocking the import as per requirements

export class BillingEngine {
  private userBalances: Map<string, number> = new Map();
  private userTiers: Map<string, BillingTier> = new Map();
  private usageLogs: Map<string, UsageStats[]> = new Map();

  setUserTier(userId: string, tier: BillingTier) {
    this.userTiers.set(userId, tier);
  }

  async processUsage(userId: string, modelId: string, inputTokens: number, outputTokens: number) {
    const model = await this.getModelPricing(modelId);
    const tier = this.userTiers.get(userId);
    const multiplier = tier ? tier.tokenPriceMultiplier : 1.0;

    const cost = (inputTokens * model.inputTokenPrice + outputTokens * model.outputTokenPrice) * multiplier / 1000;
    
    // Integration with @eco/compute (simulated)
    await computeBilling(userId, cost);

    this.updateUsageStats(userId, modelId, inputTokens, outputTokens, cost);
    return cost;
  }

  private async getModelPricing(modelId: string) {
    // In real scenario, fetch from registry
    return { inputTokenPrice: 0.01, outputTokenPrice: 0.03 };
  }

  private updateUsageStats(userId: string, modelId: string, input: number, output: number, cost: number) {
    const logs = this.usageLogs.get(userId) || [];
    const existing = logs.find(s => s.modelId === modelId);
    
    if (existing) {
      existing.totalTokens += (input + output);
      existing.totalCost += cost;
      existing.requestCount++;
    } else {
      logs.push({ modelId, totalTokens: input + output, totalCost: cost, requestCount: 1 });
    }
    this.usageLogs.set(userId, logs);
  }

  getUserStats(userId: string): UsageStats[] {
    return this.usageLogs.get(userId) || [];
  }
}

export const billingEngine = new BillingEngine();
