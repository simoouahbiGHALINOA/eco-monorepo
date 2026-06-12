import { LifecycleManager } from './lifecycle-manager.js';
import { ResourceAllocator } from './resource-allocator.js';

export class Watchdog {
  private timers: Map<string, NodeJS.Timeout> = new Map();

  constructor(
    private lifecycleManager: LifecycleManager,
    private resourceAllocator: ResourceAllocator
  ) {}

  public startTimer(entityId: string, timeLimit: number): void {
    if (!timeLimit || timeLimit <= 0) return;

    // Clear existing timer if any
    this.stopTimer(entityId);

    const timer = setTimeout(() => {
      this.handleTimeout(entityId);
    }, timeLimit);

    this.timers.set(entityId, timer);
  }

  public stopTimer(entityId: string): void {
    const timer = this.timers.get(entityId);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(entityId);
    }
  }

  private handleTimeout(entityId: string): void {
    console.warn(`Watchdog: Entity ${entityId} exceeded time limit. Triggering failure.`);
    
    // Transition to FAILED state
    const success = this.lifecycleManager.transition(entityId, 'FAILED');
    
    if (success) {
      // Reclaim resources
      this.resourceAllocator.release(entityId);
    }
    
    this.timers.delete(entityId);
  }
}
