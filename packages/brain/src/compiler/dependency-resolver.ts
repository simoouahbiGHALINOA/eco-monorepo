import { ExecutionGraph, TaskNode, TaskId } from './types.js';

export interface DependencyResolutionResult {
  graph: ExecutionGraph;
  missingDependencies: string[];
  suggestions: Record<string, string>;
}

export class DependencyResolver {
  /**
   * Ensures all required inputs for tasks are available.
   * Handles 'soft' vs 'hard' dependencies and suggests alternatives.
   */
  resolve(graph: ExecutionGraph): DependencyResolutionResult {
    const missingDependencies: string[] = [];
    const suggestions: Record<string, string> = {};
    const updatedNodes = new Map(graph.nodes);

    for (const [id, node] of graph.nodes) {
      for (const depId of node.dependencies) {
        if (!graph.nodes.has(depId)) {
          // Check if it's a hard or soft dependency
          // In this implementation, we assume dependencies in TaskNode.dependencies are hard
          // unless specified otherwise in params or a specific naming convention.
          
          const isSoft = node.params?._softDependencies?.includes(depId);
          
          if (isSoft) {
            // Soft dependency: we can continue, but maybe suggest an alternative
            suggestions[depId] = `Soft dependency ${depId} missing for ${id}. Consider using a default value or alternative source.`;
          } else {
            // Hard dependency: critical failure
            missingDependencies.push(depId);
          }
        }
      }
    }

    return {
      graph: { ...graph, nodes: updatedNodes },
      missingDependencies,
      suggestions,
    };
  }
}
