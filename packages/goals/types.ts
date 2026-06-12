export enum GoalStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export interface Goal {
  id: string;
  description: string;
  priority: number;
  status: GoalStatus;
  deadline?: Date;
  milestones?: Milestone[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Milestone {
  id: string;
  goalId: string;
  description: string;
  status: GoalStatus;
  completionCriteria: string;
  order: number;
}

export interface IGoalEngine {
  createGoal(goalData: Omit<Goal, 'id' | 'status' | 'createdAt' | 'updatedAt'>): Promise<Goal>;
  updateGoalStatus(goalId: string, status: GoalStatus): Promise<Goal>;
  getAgentGoals(agentId: string): Promise<Goal[]>;
  decomposeGoalIntoMilestones(goalId: string, milestones: Milestone[]): Promise<Goal>;
  getGoalById(goalId: string): Promise<Goal | null>;
}
