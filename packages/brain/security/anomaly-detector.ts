export interface AnomalyScore {
  agentId: string;
  score: number; // 0 to 1
  reasons: string[];
  timestamp: number;
}

export interface ResourceUsage {
  cpuUsage: number;
  memoryUsage: number;
  requestCount: number;
  failureCount: number;
}

export class AnomalyDetector {
  private usageHistory: Map<string, ResourceUsage[]> = new Map();
  private behaviorBaseline: Map<string, Set<string>> = new Map(); // agentId -> set of accessed resources/methods
  private readonly HISTORY_LIMIT = 100;
  private readonly CPU_SPIKE_THRESHOLD = 2.0; // 2x baseline
  private readonly FAILURE_RATE_THRESHOLD = 0.3; // 30% failure rate

  public recordUsage(agentId: string, usage: ResourceUsage): void {
    const history = this.usageHistory.get(agentId) || [];
    history.push(usage);
    if (history.length > this.HISTORY_LIMIT) history.shift();
    this.usageHistory.set(agentId, history);
  }

  public recordAccess(agentId: string, resourceId: string): void {
    const accessed = this.behaviorBaseline.get(agentId) || new Set();
    accessed.add(resourceId);
    this.behaviorBaseline.set(agentId, accessed);
  }

  public detectAnomaly(agentId: string, currentUsage: ResourceUsage, currentAccess: string[]): AnomalyScore {
    const reasons: string[] = [];
    let score = 0;

    const history = this.usageHistory.get(agentId) || [];
    
    // 1. Compute Spike Detection
    if (history.length > 10) {
      const avgCpu = history.reduce((acc, val) => acc + val.cpuUsage, 0) / history.length;
      if (currentUsage.cpuUsage > avgCpu * this.CPU_SPIKE_THRESHOLD) {
        reasons.push(`CPU spike detected: ${currentUsage.cpuUsage} vs avg ${avgCpu.toFixed(2)}`);
        score += 0.4;
      }
    }

    // 2. Behavioral Deviation (Sensitive Memory Access)
    const baseline = this.behaviorBaseline.get(agentId) || new Set();
    const newAccesses = currentAccess.filter(res => !baseline.has(res));
    if (newAccesses.length > 0) {
      reasons.push(`Unexpected resource access: ${newAccesses.join(', ')}`);
      score += 0.3 * Math.min(newAccesses.length, 5);
    }

    // 3. High Failure Rate
    const totalRequests = currentUsage.requestCount + 1;
    const failureRate = currentUsage.failureCount / totalRequests;
    if (failureRate > this.FAILURE_RATE_THRESHOLD) {
      reasons.push(`High failure rate: ${(failureRate * 100).toFixed(2)}%`);
      score += 0.5;
    }

    return {
      agentId,
      score: Math.min(score, 1.0),
      reasons,
      timestamp: Date.now()
    };
  }
}
