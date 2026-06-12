export interface ResourceUsage {
  cpu: number;
  gpu: number;
  tokens: number;
  memory: number;
}

export interface HeatmapEntry {
  entityId: string;
  entityType: 'agent' | 'service' | 'cluster';
  usage: ResourceUsage;
  loadFactor: number; // 0 to 1
  isHot: boolean;
}

export class SystemHeatmap {
  private usageMap: Map<string, ResourceUsage> = new Map();

  updateUsage(entityId: string, usage: ResourceUsage) {
    this.usageMap.set(entityId, usage);
  }

  getHeatmap(): HeatmapEntry[] {
    const entries: HeatmapEntry[] = [];
    
    this.usageMap.forEach((usage, entityId) => {
      const loadFactor = (usage.cpu + usage.gpu + (usage.tokens / 1000)) / 3;
      entries.push({
        entityId,
        entityType: this.inferEntityType(entityId),
        usage,
        loadFactor,
        isHot: loadFactor > 0.8
      });
    });

    return entries.sort((a, b) => b.loadFactor - a.loadFactor);
  }

  private inferEntityType(id: string): 'agent' | 'service' | 'cluster' {
    if (id.startsWith('agent_')) return 'agent';
    if (id.startsWith('svc_')) return 'service';
    return 'cluster';
  }
}

export const systemHeatmap = new SystemHeatmap();
