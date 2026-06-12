import { analyticsClient } from './analytics-db.ts';
import { 
  SubscriptionTier, 
  PRICING_TIERS, 
  UsageQuota, 
  TierLimits 
} from '@eco/contracts';

export class BillingEngine {
  /**
   * Calculates current usage for a tenant based on ClickHouse metrics
   */
  async getTenantUsage(tenantId: string, currentTier: SubscriptionTier): Promise<UsageQuota> {
    const limits = PRICING_TIERS[currentTier];
    
    // 1. Calculate token usage for the current month
    const tokenQuery = {
      query: `
        SELECT sum(tokens_used) as total 
        FROM usage_metrics 
        WHERE tenantId = {tenantId:String} 
        AND toStartOfMonth(timestamp) = toStartOfMonth(now())
      `,
      queryParams: { tenantId },
    };

    const tokenResult = await analyticsClient.query(tokenQuery);
    const consumedTokens = Number(tokenResult.result.rows[0][0]) || 0;

    // 2. Calculate active agents/coalitions
    const agentsQuery = {
      query: `
        SELECT count(distinct agentId) as total 
        FROM usage_metrics 
        WHERE tenantId = {tenantId:String}
      `,
      queryParams: { tenantId },
    };

    const agentsResult = await analyticsClient.query(agentsQuery);
    const activeAgents = Number(agentsResult.result.rows[0][0]) || 0;

    // 3. Storage usage (mocked or approximated if not in ClickHouse yet)
    const storageUsedGB = 0.1; // Placeholder

    return {
      tenantId,
      tier: currentTier,
      consumedTokens,
      activeAgents,
      storageUsedGB,
      limits,
    };
  }

  /**
   * Verifies if a requested operation is within quota
   */
  async checkQuota(tenantId: string, currentTier: SubscriptionTier, operation: 'tokens' | 'agents' | 'storage', requestedAmount: number = 1): Promise<{ 
    allowed: boolean; 
    reason?: string; 
    statusCode?: number; 
  }> {
    const usage = await this.getTenantUsage(tenantId, currentTier);
    
    if (operation === 'tokens') {
      if (usage.consumedTokens + requestedAmount > usage.limits.monthlyTokens) {
        return { 
          allowed: false, 
          reason: 'Monthly token limit exceeded', 
          statusCode: 402 
        };
      }
    } else if (operation === 'agents') {
      if (usage.activeAgents + requestedAmount > usage.limits.maxAgents) {
        return { 
          allowed: false, 
          reason: 'Maximum agent limit reached', 
          statusCode: 402 
        };
      }
    } else if (operation === 'storage') {
      if (usage.storageUsedGB + requestedAmount > usage.limits.vectorStorageGB) {
        return { 
          allowed: false, 
          reason: 'Storage capacity exceeded', 
          statusCode: 402 
        };
      }
    }

    return { allowed: true };
  }
}

export const billingEngine = new BillingEngine();
