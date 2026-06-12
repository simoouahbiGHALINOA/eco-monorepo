import { Goal, GoalStatus, IGoalEngine, Milestone } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class GoalEngine implements IGoalEngine {
  private goals: Map<string, Goal> = new Map();

  async createGoal(goalData: Omit<Goal, 'id' | 'status' | 'createdAt' | 'updatedAt'>): Promise<Goal> {
    const goal: Goal = {
      ...goalData,
      id: uuidv4(),
      status: GoalStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
      milestones: [],
    };
    this.goals.set(goal.id, goal);
    return goal;
  }

  async updateGoalStatus(goalId: string, status: GoalStatus): Promise<Goal> {
    const goal = this.goals.get(goalId);
    if (!goal) {
      throw new Error(`Goal with id ${goalId} not found`);
    }
    goal.status = status;
    goal.updatedAt = new Date();
    this.goals.set(goalId, goal);
    return goal;
  }

  async getAgentGoals(agentId: string): Promise<Goal[]> {
    // In a real implementation, goals would be linked to agentIds.
    // For this core logic, we return all goals.
    return Array.from(this.goals.values());
  }

  async decomposeGoalIntoMilestones(goalId: string, milestones: Milestone[]): Promise<Goal> {
    const goal = this.goals.get(goalId);
    if (!goal) {
      throw new Error(`Goal with id ${goalId} not found`);
    }
    goal.milestones = milestones;
    goal.updatedAt = new Date();
    this.goals.set(goalId, goal);
    return goal;
  }

  async getGoalById(goalId: string): Promise<Goal | null> {
    return this.goals.get(goalId) || null;
  }
}
