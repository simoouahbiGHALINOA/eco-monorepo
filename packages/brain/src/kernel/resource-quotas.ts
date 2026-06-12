import { ResourceRequirements } from './types.js';

export interface QuotaLimits {
  cpuTime: number;    // Total allowed CPU time (ms)
  memoryPeak: number; // Max allowed memory (MB)
  tokens: number;     // Max allowed tokens
}

export interface QuotaStatus {
  usedCpuTime: number;
  usedMemoryPeak: number;
  usedTokens: number;
}

export class ResourceQuotas {
  private quotas: Map<string, QuotaLimits> = new Map();
  private usage: Map<string, QuotaStatus> = new Map();

  /**
   * Set hard limits for a specific entity (agent/user).
   */
  public setQuota(entityId: string, limits: QuotaLimits): void {
    this.quotas.set(entityId, limits);
    if (!this.usage.has(entityId)) {
      this.usage.set(entityId, { usedCpuTime: 0, usedMemoryPeak: 0, usedTokens: 0 });
    }
  }

  /**
   * Checks if a task's requirements exceed the entity's remaining quota.
   */
  public checkQuota(entityId: string, requirements: ResourceRequirements): { allowed: boolean; reason?: string } {
    const limits = this.quotas.get(entityId);
    if (!limits) return { allowed: true }; // No quota set means unlimited

    const current = this.usage.get(entityId) || { usedCpuTime: 0, usedMemoryPeak: 0, usedTokens: 0 };

    if (requirements.memory && (current.usedMemoryPeak + requirements.memory > limits.memoryPeak)) {
      return { allowed: false, reason: 'Memory quota exceeded' };
    }

    // Note: CPU time is usually tracked over duration, but we can check if the task's 
    // requested timeLimit would push it over the total quota.
    if (requirements.timeLimit && (current.usedCpuTime + requirements.timeLimit > limits.cpuTime)) {
      return { allowed: false, reason: 'CPU time quota exceeded' };
    }

    return { allowed: true };
  }

  /**
   * Updates the usage for an entity.
   */
  public updateUsage(entityId: string, cpuTime: number, memoryUsage: number, tokens: number = 0): void {
    const current = this.usage.get(entityId) || { usedCpuTime: 0, usedMemoryPeak: 0, usedTokens: 0 };
    
    this.usage.set(entityId, {
      usedCpuTime: current.usedCpuTime + cpuTime,
      usedMemoryPeak: Math.max(current.usedMemoryPeak, memoryUsage),
      usedTokens: current.usedTokens + tokens,
    });
  }

  public getUsage(entityId: string): QuotaStatus | undefined {
    return this.usage.get(entityId);
  }

  public getLimits(entityId: string): QuotaLimits | undefined {
    return this.quotas.get(entityId);
  }
}
