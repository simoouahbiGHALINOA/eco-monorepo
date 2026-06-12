import { ResourceRequirements } from './types.js';
import { QuotaManager } from './quota-manager.js';

export class ResourceAllocator {
  private availableResources: ResourceRequirements;
  private allocatedResources: Map<string, ResourceRequirements> = new Map();
  private quotaManager?: QuotaManager;

  constructor(initialResources: ResourceRequirements, quotaManager?: QuotaManager) {
    this.availableResources = { ...initialResources };
    this.quotaManager = quotaManager;
  }

  public canAllocate(entityId: string, requirements: ResourceRequirements): boolean {
    if (requirements.cpu && (this.availableResources.cpu || 0) < requirements.cpu) return false;
    if (requirements.gpu && (this.availableResources.gpu || 0) < requirements.gpu) return false;
    if (requirements.memory && (this.availableResources.memory || 0) < requirements.memory) return false;

    if (this.quotaManager && !this.quotaManager.checkQuota(entityId, requirements)) {
      return false;
    }

    return true;
  }

  public allocate(entityId: string, requirements: ResourceRequirements): boolean {
    if (!this.canAllocate(entityId, requirements)) return false;

    if (requirements.cpu) this.availableResources.cpu! -= requirements.cpu;
    if (requirements.gpu) this.availableResources.gpu! -= requirements.gpu;
    if (requirements.memory) this.availableResources.memory! -= requirements.memory;

    if (this.quotaManager) {
      this.quotaManager.updateUsage(entityId, requirements, true);
    }

    this.allocatedResources.set(entityId, requirements);
    return true;
  }

  public release(entityId: string): void {
    const resources = this.allocatedResources.get(entityId);
    if (!resources) return;

    if (resources.cpu) this.availableResources.cpu! += resources.cpu;
    if (resources.gpu) this.availableResources.gpu! += resources.gpu;
    if (resources.memory) this.availableResources.memory! += resources.memory;

    if (this.quotaManager) {
      this.quotaManager.updateUsage(entityId, resources, false);
    }

    this.allocatedResources.delete(entityId);
  }

  public getAvailableResources() {
    return { ...this.availableResources };
  }
}
