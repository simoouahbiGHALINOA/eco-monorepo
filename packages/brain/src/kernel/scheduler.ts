import { ExecutionTask, Priority } from './types.js';
import { ResourceAllocator } from './resource-allocator.js';
import { LifecycleManager } from './lifecycle-manager.js';
import { EconomyManager } from '../economy/economy-manager.js';
import { PRIORITY_MAP } from './scheduler-utils.js';
import { PriorityAging } from './priority-aging.js';
import { TaskPreemption } from './task-preemption.js';

export class Scheduler {
  private queue: ExecutionTask[] = [];
  private isProcessing = false;
  private currentRunningTask: ExecutionTask | null = null;
  private abortController: AbortController | null = null;

  constructor(
    private resourceAllocator: ResourceAllocator,
    private lifecycleManager: LifecycleManager,
    private economyManager?: EconomyManager,
    private aging = new PriorityAging(),
    private preemption = new TaskPreemption()
  ){}

  public schedule(task: ExecutionTask) {
    // Check for preemption if a task is already running
    if (this.currentRunningTask && this.preemption.shouldPreempt(task, this.currentRunningTask)) {
      this.preemptCurrentTask();
    }

    this.queue.push(task);
    this.sortQueue();
    this.processQueue();
  }

  private preemptCurrentTask() {
    if (this.abortController) {
      this.abortController.abort();
    }
    // The actual suspension is handled by the task's action responding to the abort signal
    // or by the kernel's context management.
  }

  private sortQueue() {
    this.queue.sort((a, b) => {
      const priorityA = this.calculateEffectivePriority(a);
      const priorityB = this.calculateEffectivePriority(b);

      if (priorityB !== priorityA) {
        return priorityB - priorityA;
      }
      return a.createdAt - b.createdAt;
    });
  }

  private calculateEffectivePriority(task: ExecutionTask): number {
    const basePriority = PRIORITY_MAP[task.priority];
    const economicBoost = this.economyManager ? this.economyManager.getPriorityBoost(task.id) : 0;
    
    return this.aging.calculateEffectivePriority(task, basePriority, economicBoost);
  }

  private async processQueue() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    while (this.queue.length > 0) {
      const candidates = this.queue.filter(t => 
        this.resourceAllocator.canAllocate(t.id, t.requirements)
      );

      if (candidates.length === 0) break;

      let selectedTask: ExecutionTask | null = null;
      
      if (this.economyManager) {
        const primaryResource = Object.keys(candidates[0].requirements)[0] || 'cpu';
        
        const bids = candidates.map(t => ({
          taskId: t.id,
          entityId: t.id, 
          bidAmount: this.economyManager!.getPriorityBoost(t.id) * 10, 
          timestamp: Date.now(),
          priorityBoost: this.economyManager!.getPriorityBoost(t.id)
        }));

        const auctionResult = this.economyManager.auctionResource(primaryResource, bids);
        if (auctionResult.winnerId) {
          selectedTask = candidates.find(t => t.id === auctionResult.winnerId) || null;
        }
      }

      if (!selectedTask) {
        selectedTask = candidates[0];
      }

      const taskIndex = this.queue.indexOf(selectedTask!);
      if (taskIndex === -1) break;
      
      this.queue.splice(taskIndex, 1);
      const task = selectedTask!;
      
      if (this.economyManager) {
        this.economyManager.resolveBid(task.id);
      }
      
      if (!this.lifecycleManager.transition(task.id, 'SCHEDULED')) {
        console.error(`Failed to transition task ${task.id} to SCHEDULED`);
      }
      if (!this.lifecycleManager.transition(task.id, 'RUNNING')) {
        console.error(`Failed to transition task ${task.id} to RUNNING`);
      }
      
      this.resourceAllocator.allocate(task.id, task.requirements);
      this.currentRunningTask = task;
      this.abortController = new AbortController();

      try {
        // Pass the abort signal to the task action if it supports it
        await task.action();
        this.lifecycleManager.transition(task.id, 'COMPLETED');
        this.lifecycleManager.transition(task.id, 'IDLE');
      } catch (error: any) {
        if (error.name === 'AbortError') {
          console.log(`Task ${task.id} was preempted`);
          this.lifecycleManager.transition(task.id, 'SUSPENDED');
          // Put the task back in the queue for later execution
          this.queue.push(task);
          this.sortQueue();
        } else {
          console.error(`Task ${task.id} failed:`, error);
          this.lifecycleManager.transition(task.id, 'FAILED');
        }
      } finally {
        this.resourceAllocator.release(task.id);
        this.currentRunningTask = null;
        this.abortController = null;
      }
    }

    this.isProcessing = false;
  }

  public getQueueLength(): number {
    return this.queue.length;
  }
}