import { EntityQuota, ResourceRequirements } from './types.js';

export class QuotaManager {
  private quotas: Map<string, EntityQuota> = new Map();
  private usage: Map<string, ResourceRequirements> = new Map();
  private defaultQuota: EntityQuota;

  constructor(defaultQuota?: EntityQuota) {
    this.defaultQuota = defaultQuota || {
      maxCpu: 100,
      maxGpu: 100,
      maxMemory: 1024,
    };
  }

  public setQuota(entityId: string, quota: EntityQuota): void {
    this.quotas.set(entityId, quota);
  }

  public getQuota(entityId: string): EntityQuota {
    return this.quotas.get(entityId) || this.defaultQuota;
  }

  public checkQuota(entityId: string, requirements: ResourceRequirements): boolean {
    const quota = this.getQuota(entityId);
    const currentUsage = this.usage.get(entityId) || { cpu: 0, gpu: 0, memory: 0 };

    if ((currentUsage.cpu || 0) + (requirements.cpu || 0) > quota.maxCpu) return false;
    if ((currentUsage.gpu || 0) + (requirements.gpu || 0) > quota.maxGpu) return false;
    if ((currentUsage.memory || 0) + (requirements.memory || 0) > quota.maxMemory) return false;

    return true;
  }

  public updateUsage(entityId: string, requirements: ResourceRequirements, allocate: boolean): void {
    const currentUsage = this.usage.get(entityId) || { cpu: 0, gpu: 0, memory: 0 };
    
    const newUsage = {
      cpu: (currentUsage.cpu || 0) + (allocate ? (requirements.cpu || 0) : -(requirements.cpu || 0)),
      gpu: (currentUsage.gpu || 0) + (allocate ? (requirements.gpu || 0) : -(requirements.gpu || 0)),
      memory: (currentUsage.memory || 0) + (allocate ? (requirements.memory || 0) : -(requirements.memory || 0)),
    };

    this.usage.set(entityId, newUsage);
  }

  public getCurrentUsage(entityId: string): ResourceRequirements {
    return this.usage.get(entityId) || { cpu: 0, gpu: 0, memory: 0 };
  }
}
