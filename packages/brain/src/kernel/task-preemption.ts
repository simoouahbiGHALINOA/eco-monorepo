import { ExecutionTask, Priority } from './types.js';
import { PRIORITY_MAP } from './scheduler-utils.js';

export interface PreemptionConfig {
  preemptiblePriorities: Priority[];
  minPriorityDiff: number;
}

export class TaskPreemption {
  constructor(private config: PreemptionConfig = { 
    preemptiblePriorities: ['LOW', 'MEDIUM'], 
    minPriorityDiff: 1 
  }) {}

  /**
   * Determines if a new high-priority task should preempt a currently running task.
   */
  public shouldPreempt(newTask: ExecutionTask, runningTask: ExecutionTask): boolean {
    const newPriority = PRIORITY_MAP[newTask.priority];
    const runningPriority = PRIORITY_MAP[runningTask.priority];

    // Only preempt if the running task is marked as preemptible
    if (!this.config.preemptiblePriorities.includes(runningTask.priority)) {
      return false;
    }

    // Preempt if the new task has a significantly higher priority
    return (newPriority - runningPriority) >= this.config.minPriorityDiff;
  }

  public getConfig(): PreemptionConfig {
    return this.config;
  }
}
