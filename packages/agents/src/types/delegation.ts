import { AgentRoleType } from './roles';

export interface TaskDecomposition {
  taskId: string;
  parentTaskId?: string;
  description: string;
  requiredRole: AgentRoleType;
  estimatedEffort: number;
  dependencies: string[]; // Task IDs
  priority: number;
  status: 'pending' | 'assigned' | 'in-progress' | 'completed' | 'failed';
}

export interface DelegationRequest {
  requestId: string;
  originatorId: string;
  targetRole: AgentRoleType;
  task: TaskDecomposition;
  offeredCompensation: number;
  deadline: Date;
}

export interface DelegationAcceptance {
  requestId: string;
  acceptorId: string;
  agreedCompensation: number;
  estimatedCompletionDate: Date;
}

export interface GoalHierarchy {
  rootGoal: {
    id: string;
    description: string;
    successCriteria: string[];
  };
  subGoals: TaskDecomposition[];
  delegationMap: Map<string, string>; // Task ID -> Agent ID
}

export interface DelegationProtocol {
  decomposeGoal(goal: any): Promise<TaskDecomposition[]>;
  findBestAgent(task: TaskDecomposition): Promise<string>;
  negotiateTerms(request: DelegationRequest): Promise<DelegationAcceptance>;
  verifyCompletion(taskId: string): Promise<boolean>;
}
