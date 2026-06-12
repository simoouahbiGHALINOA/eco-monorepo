import { ResourceAllocator } from './resource-allocator.js';
import { LifecycleManager } from './lifecycle-manager.js';
import { Scheduler } from './scheduler.js';
import { ResourceRequirements, ExecutionTask } from './types.js';
import { ExecutionContextManager } from './execution-context.js';
import { ProcessIsolation } from './process-isolation.js';
import { ResourceQuotas } from './resource-quotas.js';
import { GpuCpuTokenBilling } from './gpu-cpu-token-billing.js';

export interface KernelConfig {
  initialResources: ResourceRequirements;
}

export class ExecutionKernel {
  public readonly resourceAllocator: ResourceAllocator;
  public readonly lifecycleManager: LifecycleManager;
  public readonly scheduler: Scheduler;
  public readonly contextManager: ExecutionContextManager;
  public readonly isolation: ProcessIsolation;
  public readonly quotas: ResourceQuotas;
  public readonly billing: GpuCpuTokenBilling;

  constructor(config: KernelConfig) {
    this.resourceAllocator = new ResourceAllocator(config.initialResources);
    this.lifecycleManager = new LifecycleManager();
    this.contextManager = new ExecutionContextManager();
    this.isolation = new ProcessIsolation(this.contextManager);
    this.scheduler = new Scheduler(this.resourceAllocator, this.lifecycleManager);
    this.quotas = new ResourceQuotas();
    this.billing = new GpuCpuTokenBilling();
  }

  public async execute(task: Omit<ExecutionTask, 'createdAt'>) {
    const executionTask = {
      ...task,
      createdAt: Date.now()
    };

    // Check quotas before starting
    const entityId = task.entityId || 'system';
    const quotaCheck = this.quotas.checkQuota(entityId, task.requirements);
    if (!quotaCheck.allowed) {
      throw new Error(`Task execution denied: ${quotaCheck.reason}`);
    }

    this.lifecycleManager.registerEntity(task.id, {
      priority: task.priority,
      resources: task.requirements
    });

    // Create execution context for the task
    this.contextManager.createContext(
      task.id, 
      entityId, 
      task.priority, 
      task.requirements
    );

    this.isolation.setKernel(this);
    
    // The scheduler will handle the transition to RUNNING and resource allocation
    this.scheduler.schedule(executionTask);
    
    // Return the task ID so the caller can track it
    return executionTask.id;
  }
}
