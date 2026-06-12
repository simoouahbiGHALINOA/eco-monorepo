import { WorldStateEngine } from './world-state-engine.js';
import { WorldSnapshot } from './types.js';
import { ExecutionGraph, TaskNode } from '../compiler/types.js';

export interface SimulationResult {
  success: boolean;
  executionTime: number;
  finalState: WorldSnapshot;
  logs: string[];
  failures: { taskId: string; reason: string }[];
  resourceConsumption: Record<string, number>;
}

export class SimulationEngine {
  constructor(private realWorld: WorldStateEngine) {}

  /**
   * Forks the current system state into a sandbox and runs an Execution DAG.
   */
  async simulate(graph: ExecutionGraph, overrides: Record<string, any> = {}): Promise<SimulationResult> {
    const sandboxWorld = new WorldStateEngine();
    const snapshot = this.realWorld.createSnapshot();
    sandboxWorld.restoreSnapshot(snapshot);

    const logs: string[] = [];
    const failures: { taskId: string; reason: string }[] = [];
    const resourceConsumption: Record<string, number> = {};
    const startTime = Date.now();

    // Apply overrides to the sandbox world (e.g., reducing GPU quota or removing an agent)
    this.applyOverrides(sandboxWorld, overrides);

    for (const taskId of graph.executionOrder) {
      const node = graph.nodes.get(taskId);
      if (!node) continue;

      // Check if dependencies failed
      const depsFailed = node.dependencies.some(depId => 
        failures.some(f => f.taskId === depId)
      );

      if (depsFailed) {
        logs.push(`Task ${taskId} skipped due to dependency failure.`);
        failures.push({ taskId, reason: 'Dependency failure' });
        continue;
      }

      try {
        logs.push(`Simulating task ${taskId}: ${node.action}...`);
        
        // Simulate resource consumption
        const reqs = node.requirements;
        for (const [res, amount] of Object.entries(reqs)) {
          resourceConsumption[res] = (resourceConsumption[res] || 0) + (amount as number);
        }

        // Simulate potential failure based on overrides or random chance
        if (overrides[`fail_${taskId}`] === true) {
          throw new Error(`Simulated failure for task ${taskId}`);
        }

        // In a real simulation, we would apply the effect of the action to the sandboxWorld
        // For now, we simulate a successful state transition
        logs.push(`Task ${taskId} completed successfully.`);
      } catch (error: any) {
        logs.push(`Task ${taskId} failed: ${error.message}`);
        failures.push({ taskId, reason: error.message });
        
        if (node.onError === 'fail') {
          return {
            success: false,
            executionTime: Date.now() - startTime,
            finalState: sandboxWorld.createSnapshot(),
            logs,
            failures,
            resourceConsumption
          };
        }
      }
    }

    return {
      success: failures.length === 0,
      executionTime: Date.now() - startTime,
      finalState: sandboxWorld.createSnapshot(),
      logs,
      failures,
      resourceConsumption
    };
  }

  private applyOverrides(world: WorldStateEngine, overrides: Record<string, any>): void {
    // Example: "remove_agent_X" -> removes agent X from world
    for (const [key, value] of Object.entries(overrides)) {
      if (key.startsWith('remove_')) {
        const id = key.replace('remove_', '');
        world.removeEntity(id);
      }
      // Other overrides can be handled here (e.g. modifying entity capabilities)
    }
  }
}
