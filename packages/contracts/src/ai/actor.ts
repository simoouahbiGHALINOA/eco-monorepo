export type GoalStatus = 'pending' | 'in_progress' | 'completed' | 'failed' | 'blocked';

export interface Goal {
  id: string;
  description: string;
  priority: number;
  status: GoalStatus;
  dependencies: string[];
  createdAt: number;
  updatedAt: number;
  subGoals?: string[];
}

export interface Personality {
  cooperation: number; // 0 (competitive) to 1 (cooperative)
  ambition: number;    // 0 (passive) to 1 (aggressive)
  curiosity: number;    // 0 (focused) to 1 (exploratory)
}

export interface ActorState {
  id: string;
  walletId: string;
  memoryId: string;
  currentGoalId: string | null;
  goalStack: Goal[];
  personality: Personality;
  resourcesConsumed: {
    cpu: number;
    gpu: number;
    memory: number;
  };
  metadata: Record<string, any>;
}

export interface ActorMessage {
  type: string;
  payload: any;
  senderId: string;
  timestamp: number;
}

export interface ActorCapabilities {
  actions: string[];
  specialties: string[];
}
