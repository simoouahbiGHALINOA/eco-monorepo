import { ExecutionTask, Priority } from './types.js';
import { PRIORITY_MAP } from './scheduler-utils.js';

export interface AgingConfig {
  intervalMs: number;
  priorityBoostAmount: number;
}

export class PriorityAging {
  constructor(private config: AgingConfig = { intervalMs: 5000, priorityBoostAmount: 1 }) {}

  /**
   * Calculates the effective priority of a task based on its base priority and wait time.
   * This prevents starvation of low-priority tasks.
   */
  public calculateEffectivePriority(task: ExecutionTask, basePriority: number, economicBoost: number): number {
    const waitTime = Date.now() - task.createdAt;
    const agingBoost = Math.floor(waitTime / this.config.intervalMs) * this.config.priorityBoostAmount;
    
    return basePriority + economicBoost + agingBoost;
  }

  public getConfig(): AgingConfig {
    return this.config;
  }
}
