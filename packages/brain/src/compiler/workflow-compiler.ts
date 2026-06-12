import { AIIntent, ExecutionGraph, TaskId, TaskNode } from './types.js';
import { ServiceRegistry } from './service-registry.js';

export class WorkflowCompiler {
  /**
   * Transforms high-level AI intent into a formal Execution Graph (DAG).
   */
  compile(intent: AIIntent): ExecutionGraph {
    const nodes = new Map<TaskId, TaskNode>();
    
    // 1. DAG Generation: Create nodes from intent steps
    intent.steps.forEach((step, index) => {
      const id = step.id || `task_${index}`;
      
      // If no explicit dependencies, assume sequential dependency on previous step
      const dependencies = step.dependsOn || (index > 0 ? [`task_${index - 1}`] : []);

      const serviceMapping = ServiceRegistry.getMapping(step.action);

      nodes.set(id, {
        id,
        action: step.action,
        serviceId: serviceMapping.serviceId,
        requirements: serviceMapping.defaultRequirements,
        params: step.params,
        dependencies,
        onError: 'fail', // Default failure policy
        retryPolicy: {
          maxAttempts: 3,
          backoff: 'exponential'
        }
      });
    });

    // 2. Dependency Resolution & Execution Order
    const executionOrder = this.resolveDependencies(nodes);
    
    // 3. Identify Root Nodes (those with no dependencies)
    const rootNodes = Array.from(nodes.keys()).filter(id => {
      const node = nodes.get(id);
      return !node || node.dependencies.length === 0;
    });

    return {
      nodes,
      rootNodes,
      executionOrder
    };
  }

  private resolveDependencies(nodes: Map<TaskId, TaskNode>): TaskId[] {
    const order: TaskId[] = [];
    const visited = new Set<TaskId>();
    const visiting = new Set<TaskId>();

    const visit = (id: TaskId) => {
      if (visiting.has(id)) {
        throw new Error(`Circular dependency detected at task: ${id}`);
      }
      if (!visited.has(id)) {
        visiting.add(id);
        const node = nodes.get(id);
        if (node) {
          node.dependencies.forEach(depId => visit(depId));
        }
        visiting.delete(id);
        visited.add(id);
        order.push(id);
      }
    };

    Array.from(nodes.keys()).forEach(id => visit(id));
    return order;
  }

  /**
   * Identifies which tasks can be executed in parallel at a given stage.
   */
  getParallelBatches(graph: ExecutionGraph): TaskId[][] {
    const batches: TaskId[][] = [];
    const completed = new Set<TaskId>();
    const remaining = new Set(graph.executionOrder);

    while (remaining.size > 0) {
      const currentBatch: TaskId[] = [];
      
      for (const id of Array.from(remaining)) {
        const node = graph.nodes.get(id);
        if (node && node.dependencies.every(dep => completed.has(dep))) {
          currentBatch.push(id);
        }
      }

      if (currentBatch.length === 0) {
        throw new Error('Deadlock detected in execution graph: unable to resolve remaining tasks.');
      }

      batches.push(currentBatch);
      currentBatch.forEach(id => {
        completed.add(id);
        remaining.delete(id);
      });
    }

    return batches;
  }
}
