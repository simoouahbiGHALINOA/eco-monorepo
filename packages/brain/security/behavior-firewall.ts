import { AnomalyScore } from './anomaly-detector.js';

export enum AgentStatus {
  Healthy,
  Throttled,
  Quarantined,
  Blocked
}

export interface BehavioralRule {
  id: string;
  description: string;
  check: (usage: any) => boolean;
  action: AgentStatus;
}

export class BehaviorFirewall {
  private agentStates: Map<string, AgentStatus> = new Map();
  private rules: BehavioralRule[] = [];

  constructor() {
    this.setupDefaultRules();
  }

  private setupDefaultRules() {
    this.rules.push({
      id: 'MEM_GRAPH_LIMIT',
      description: 'No agent should call MemoryGraph more than 100 times per second',
      check: (usage) => usage.memoryGraphCalls > 100,
      action: AgentStatus.Throttled
    });
  }

  public updateAgentState(agentId: string, anomalyScore: AnomalyScore): void {
    if (anomalyScore.score > 0.8) {
      this.agentStates.set(agentId, AgentStatus.Quarantined);
    } else if (anomalyScore.score > 0.5) {
      this.agentStates.set(agentId, AgentStatus.Throttled);
    } else {
      this.agentStates.set(agentId, AgentStatus.Healthy);
    }
  }

  public checkAccess(agentId: string): { allowed: boolean, status: AgentStatus } {
    const status = this.agentStates.get(agentId) || AgentStatus.Healthy;
    
    if (status === AgentStatus.Blocked || status === AgentStatus.Quarantined) {
      return { allowed: false, status };
    }
    
    return { allowed: true, status };
  }

  public quarantineAgent(agentId: string): void {
    this.agentStates.set(agentId, AgentStatus.Quarantined);
  }

  public liftQuarantine(agentId: string): void {
    this.agentStates.set(agentId, AgentStatus.Healthy);
  }

  public getStatus(agentId: string): AgentStatus {
    return this.agentStates.get(agentId) || AgentStatus.Healthy;
  }
}
