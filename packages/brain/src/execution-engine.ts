import { eventOS } from './event-os-bus.js';
import { Event, EventType } from './types.js';
import { controlPlane, ServiceStatus } from './control-plane.js';

export interface Task {
  id: string;
  type: string;
  payload: any;
  dependencies: string[];
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: any;
  error?: string;
}

export interface ExecutionPlan {
  taskId: string;
  serviceId: string;
  order: number;
}

export class ExecutionEngine {
  private activeTasks = new Map<string, Task>();

  constructor() {
    this.initListeners();
  }

  private async initListeners() {
    const attemptInit = async () => {
      try {
        await eventOS.waitUntilReady();
        await eventOS.subscribeSimple('system.task.execute', async (event: Event<{ task: Task }>) => {
          await this.executeTask(event.payload.task);
        });
      } catch (e: unknown) {
        console.error('[ExecutionEngine] Failed to initialize EventBus listeners:', e);
      }
    };
    attemptInit();
  }

  async executeTask(task: Task) {
    console.log(`[ExecutionEngine] Executing task ${task.id} of type ${task.type}`);
    this.activeTasks.set(task.id, { ...task, status: 'running' });

    try {
      // Resolve which service can handle this task
      const services = controlPlane.getHealthyServicesByCapability(task.type);
      if (services.length === 0) {
        throw new Error(`No healthy services available for capability: ${task.type}`);
      }

      // Simple load balancing: pick the first available
      const targetService = services[0];
      
      console.log(`[ExecutionEngine] Dispatching task ${task.id} to service ${targetService.name} (${targetService.id})`);
      
      // In a real distributed system, this would be a gRPC call or a specific NATS subject for the service
      await eventOS.publish(`service.${targetService.id}.execute`, {
        taskId: task.id,
        payload: task.payload
      }, {
        tenantId: 'system',
        timestamp: Date.now(),
        correlationId: crypto.randomUUID(),
      });

      // We wait for a completion event (handled by the listener)
    } catch (error: any) {
      console.error(`[ExecutionEngine] Task ${task.id} failed: ${error.message}`);
      this.markTaskFailed(task.id, error.message);
    }
  }

  async markTaskCompleted(taskId: string, result: any) {
    const task = this.activeTasks.get(taskId);
    if (task) {
      task.status = 'completed';
      task.result = result;
      this.activeTasks.set(taskId, task);
      console.log(`[ExecutionEngine] Task ${taskId} completed successfully`);
    }
  }

  private markTaskFailed(taskId: string, error: string) {
    const task = this.activeTasks.get(taskId);
    if (task) {
      task.status = 'failed';
      task.error = error;
      this.activeTasks.set(taskId, task);
    }
  }
}

export const executionEngine = new ExecutionEngine();
