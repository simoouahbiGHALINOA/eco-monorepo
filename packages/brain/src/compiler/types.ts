import { ResourceRequirements } from '../kernel/types.js';

export type TaskId = string;

export interface IntentStep {
  id?: string;
  description: string;
  action: string;
  params: Record<string, any>;
  dependsOn?: string[];
}

export interface TaskNode {
  id: TaskId;
  action: string;
  serviceId: string;
  requirements: ResourceRequirements;
  params: Record<string, any>;
  dependencies: TaskId[];
  timeout?: number;
  retryPolicy?: {
    maxAttempts: number;
    backoff: 'fixed' | 'exponential';
  };
  onError?: 'fail' | 'continue' | 'rollback';
  rollbackAction?: string;
}

export interface ExecutionGraph {
  nodes: Map<TaskId, TaskNode>;
  rootNodes: TaskId[];
  executionOrder: TaskId[];
}

export interface AIIntent {
  goal: string;
  steps: IntentStep[];
}
