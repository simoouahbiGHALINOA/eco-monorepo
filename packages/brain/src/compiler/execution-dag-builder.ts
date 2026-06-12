import { IntentStep, TaskId } from './intent-parser.js';
import { ExecutionGraph, TaskNode } from './types.js';
import { ResourceRequirements } from '../kernel/types.js';

export class ExecutionDAGBuilder {
  /**
   * Constructs a Directed Acyclic Graph (DAG) from parsed IntentSteps.
   * Maps IntentSteps to TaskNodes and determines the execution order.
   */
  build(steps: IntentStep[]): ExecutionGraph {
    const nodes = new Map<TaskId, TaskNode>();
    const adjList = new Map<TaskId, TaskId[]>();
    const inDegree = new Map<TaskId, number>();

    // Initialize nodes and dependency tracking
    for (const step of steps) {
      const id = step.id || `step-${Math.random().toString(36).substring(2, 11)}`;
      nodes.set(id, this.mapToTaskNode(step, id));
      adjList.set(id, []);
      inDegree.set(id, 0);
    }

    // Build edges
    for (const step of steps) {
      const stepId = step.id || `step-${Math.random().toString(36).substring(2, 11)}`;
      const deps = step.dependsOn || [];
      for (const depId of deps) {
        if (!nodes.has(depId)) {
          throw new Error(`Dependency ${depId} not found for step ${stepId}`);
        }
        
        // Edge from dependency to current step
        const neighbors = adjList.get(depId) || [];
        neighbors.push(stepId);
        adjList.set(depId, neighbors);
        
        inDegree.set(stepId, (inDegree.get(stepId) || 0) + 1);
      }
    }

    // Topological Sort (Kahn's Algorithm)
    const executionOrder: TaskId[] = [];
    const queue: TaskId[] = [];

    for (const [id, degree] of Array.from(inDegree.entries())) {
      if (degree === 0) {
        queue.push(id);
      }
    }

    while (queue.length > 0) {
      const u = queue.shift()!;
      executionOrder.push(u);

      const neighbors = adjList.get(u) || [];
      for (const v of neighbors) {
        inDegree.set(v, (inDegree.get(v) || 0) - 1);
        if (inDegree.get(v) === 0) {
          queue.push(v);
        }
      }
    }

    if (executionOrder.length !== steps.length) {
      throw new Error('Cyclic dependency detected in intent steps');
    }

    // Identify root nodes (those with no dependencies)
    const rootNodes = steps
      .filter(step => !step.dependsOn || step.dependsOn.length === 0)
      .map(step => step.id || 'unknown');

    return {
      nodes,
      rootNodes: rootNodes.filter(id => id !== 'unknown') as TaskId[],
      executionOrder,
    };
  }

  private mapToTaskNode(step: IntentStep, id: TaskId): TaskNode {
    return {
      id: id,
      action: step.action,
      serviceId: `service_${step.action}`, // Simplified mapping
      requirements: {
        cpu: 1,
        memory: 128,
        gpu: 0,
      } as ResourceRequirements,
      params: step.params,
      dependencies: step.dependsOn || [],
      timeout: 30000,
      retryPolicy: {
        maxAttempts: 3,
        backoff: 'exponential',
      },
      onError: 'fail',
    };
  }
}
