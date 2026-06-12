import { ExecutionContext, ExecutionContextManager } from './execution-context.js';
import { ExecutionKernel } from './index.js';

/**
 * ProcessIsolation provides the logic to ensure tasks are isolated from each other.
 * It manages the boundaries between different execution contexts to prevent
 * cross-task interference and resource leakage.
 */
export class ProcessIsolation {
  constructor(
    private contextManager: ExecutionContextManager,
    private kernel?: ExecutionKernel
  ) {}

  public setKernel(kernel: ExecutionKernel): void {
    this.kernel = kernel;
  }

  /**
   * Wraps a task execution within an isolated scope.
   * This ensures that the task only has access to its own ExecutionContext.
   */
  public async isolate<T>(pid: string, taskAction: (ctx: ExecutionContext) => Promise<T>): Promise<T> {
    const context = this.contextManager.getContext(pid);
    if (!context) {
      throw new Error(`No execution context found for PID: ${pid}`);
    }

    // Transition to RUNNING state
    this.contextManager.updateState(pid, 'RUNNING');
    
    const startTime = Date.now();
    
    try {
      // Pass the abort signal to the task action if it supports it
      // We wrap the action to handle the abort signal
      const result = await taskAction(context);
      return result;
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log(`[Isolation] Process ${pid} was preempted.`);
        throw error;
      }
      console.error(`[Isolation] Process ${pid} encountered a critical error:`, error);
      throw error;
    } finally {
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Record resource usage (simplified estimation)
      this.contextManager.recordUsage(pid, duration, context.limits.memory || 0);
      
      // Billing and Quota Update
      if (this.kernel) {
        const entityId = context.ownerId;
        const tokens = context.metadata.tokensUsed || 0;
        const gpuCycles = context.metadata.gpuCyclesUsed || 0;
        
        this.kernel.quotas.updateUsage(entityId, duration, context.limits.memory || 0, tokens);
        
        const cost = this.kernel.billing.calculateCost(
          context, 
          duration, 
          context.limits.memory || 0, 
          tokens, 
          gpuCycles
        );
        await this.kernel.billing.billEntity(entityId, cost);
      }
      
      // Transition to TERMINATED or WAITING depending on the outcome
      // If it was aborted, it might be SUSPENDED (handled by abortTask)
      if (context.state !== 'SUSPENDED') {
        this.contextManager.updateState(pid, 'TERMINATED');
      }
    }
  }

  /**
   * Validates if a process is attempting to access resources outside its own context.
   */
  public validateAccess(pid: string, targetPid: string): boolean {
    if (pid === targetPid) return true;
    
    // Basic isolation: processes cannot access other processes' contexts
    // unless they have specific administrative privileges (not implemented here)
    return false;
  }

  /**
   * Cleans up all resources associated with a process to prevent leaks.
   */
  public purgeProcess(pid: string): void {
    const context = this.contextManager.getContext(pid);
    if (context) {
      context.scope.clear();
      this.contextManager.destroyContext(pid);
    }
  }
}
