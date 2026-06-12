import { Priority, ResourceRequirements } from './types.js';

/**
 * ExecutionContext defines the state, environment, and metadata 
 * associated with a running task, acting as a "Process Control Block" (PCB).
 */
export interface ExecutionContext {
  pid: string;               // Process ID
  ownerId: string;            // Entity/Actor ID that owns this process
  priority: Priority;        // Current execution priority
  state: 'RUNNING' | 'SUSPENDED' | 'WAITING' | 'TERMINATED';
  
  // Resource constraints and usage
  limits: ResourceRequirements;
  usage: {
    cpuTime: number;         // Total CPU time consumed (ms)
    memoryPeak: number;      // Peak memory usage (MB)
    startTime: number;       // Timestamp of start
    lastWakeTime: number;     // Last time the process was scheduled
  };

  // Execution environment
  env: Record<string, string | number | boolean>;
  scope: Map<string, any>;   // Isolated variable scope for the task
  
  // Control signals
  abortController: AbortController;
  
  // Metadata
  metadata: Record<string, any>;
  createdAt: number;
}

export class ExecutionContextManager {
  private contexts: Map<string, ExecutionContext> = new Map();

  /**
   * Creates a new execution context for a task.
   */
  public createContext(pid: string, ownerId: string, priority: Priority, limits: ResourceRequirements): ExecutionContext {
    const context: ExecutionContext = {
      pid,
      ownerId,
      priority,
      state: 'WAITING',
      limits,
      usage: {
        cpuTime: 0,
        memoryPeak: 0,
        startTime: Date.now(),
        lastWakeTime: Date.now(),
      },
      env: {},
      scope: new Map(),
      abortController: new AbortController(),
      metadata: {},
      createdAt: Date.now(),
    };
    this.contexts.set(pid, context);
    return context;
  }

  public getContext(pid: string): ExecutionContext | undefined {
    return this.contexts.get(pid);
  }

  public updateState(pid: string, state: ExecutionContext['state']): void {
    const ctx = this.contexts.get(pid);
    if (ctx) {
      ctx.state = state;
      if (state === 'RUNNING') {
        ctx.usage.lastWakeTime = Date.now();
      }
    }
  }

  public recordUsage(pid: string, cpuTime: number, memoryUsage: number): void {
    const ctx = this.contexts.get(pid);
    if (ctx) {
      ctx.usage.cpuTime += cpuTime;
      ctx.usage.memoryPeak = Math.max(ctx.usage.memoryPeak, memoryUsage);
    }
  }

  public abortTask(pid: string): void {
    const ctx = this.contexts.get(pid);
    if (ctx) {
      ctx.abortController.abort();
      this.updateState(pid, 'SUSPENDED');
    }
  }

  public destroyContext(pid: string): void {
    this.contexts.delete(pid);
  }

  public getAllContexts(): ExecutionContext[] {
    return Array.from(this.contexts.values());
  }
}
