import { Goal, GoalStatus, ActorState } from './types.js';

export class GoalManager {
  constructor(private state: ActorState) {}

  public addGoal(goalData: Omit<Goal, 'id' | 'status' | 'createdAt' | 'updatedAt'>): string {
    const goalId = `goal_${Math.random().toString(36).substr(2, 9)}`;
    const newGoal: Goal = {
      ...goalData,
      id: goalId,
      status: 'pending',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      subGoals: []
    };
    
    this.state.goalStack.push(newGoal);
    this.sortGoals();
    return goalId;
  }

  public createSubGoal(parentId: string, goalData: Omit<Goal, 'id' | 'status' | 'createdAt' | 'updatedAt'>): string {
    const subGoalId = this.addGoal(goalData);
    const parent = this.state.goalStack.find(g => g.id === parentId);
    if (parent) {
      parent.subGoals = parent.subGoals || [];
      parent.subGoals.push(subGoalId);
    }
    return subGoalId;
  }

  public updateGoalStatus(goalId: string, status: GoalStatus) {
    const goal = this.state.goalStack.find(g => g.id === goalId);
    if (goal) {
      goal.status = status;
      goal.updatedAt = Date.now();
      
      // If a goal is completed, check if its parent can be completed
      if (status === 'completed') {
        this.checkParentGoals(goalId);
      }
    }
  }

  private checkParentGoals(goalId: string) {
    const parent = this.state.goalStack.find(g => g.subGoals?.includes(goalId));
    if (parent && parent.subGoals?.every(sgId => 
      this.state.goalStack.find(g => g.id === sgId)?.status === 'completed'
    )) {
      this.updateGoalStatus(parent.id, 'completed');
    }
  }

  private sortGoals() {
    this.state.goalStack.sort((a, b) => b.priority - a.priority);
  }

  public getNextPendingGoal(): Goal | null {
    return this.state.goalStack.find(g => g.status === 'pending') || null;
  }
}