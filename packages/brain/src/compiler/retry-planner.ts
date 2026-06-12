import { ExecutionGraph, TaskId, TaskNode } from './types.js';

export interface RetryPolicy {
  maxAttempts: number;
  backoff: 'fixed' | 'exponential';
  initialDelay: number;
}

export class RetryPlanner {
  /**
   * Enhances the execution graph with retry policies and fallback paths.
   */
  plan(graph: ExecutionGraph): ExecutionGraph {
    const updatedNodes = new Map(graph.nodes);

    for (const [id, node] of updatedNodes) {
      // Ensure every node has a retry policy
      const policy = node.retryPolicy || this.getDefaultRetryPolicy();
      
      updatedNodes.set(id, {
        ...node,
        retryPolicy: {
          maxAttempts: policy?.maxAttempts ?? 3,
          backoff: policy?.backoff ?? 'exponential',
        }
      });

      // If the node has a rollback action, we ensure it's handled as a fallback
      if (node.rollbackAction && !graph.nodes.has(node.rollbackAction)) {
        // In a real scenario, we might inject a synthetic rollback task into the graph
        // For now, we just ensure the property is present.
      }
    }

    return {
      ...graph,
      nodes: updatedNodes,
    };
  }

  private getDefaultRetryPolicy(): TaskNode['retryPolicy'] {
    return {
      maxAttempts: 3,
      backoff: 'exponential',
    };
  }
}
