import { ExecutionGraph, TaskId, TaskNode } from './types.js';

export class ExecutionOptimizer {
  /**
   * Analyzes the DAG to merge redundant tasks, parallelize independent branches,
   * and reorder tasks for efficiency.
   */
  optimize(graph: ExecutionGraph): ExecutionGraph {
    let optimizedNodes = new Map(graph.nodes);
    let optimizedOrder = [...graph.executionOrder];

    // 1. Merge Redundant Tasks
    // Redundant tasks are those with the same action, serviceId, and params, 
    // and whose dependencies are compatible.
    optimizedNodes = this.mergeRedundantTasks(optimizedNodes);
    
    // Update execution order after merging
    optimizedOrder = this.recalculateExecutionOrder(optimizedNodes, graph.rootNodes);

    return {
      ...graph,
      nodes: optimizedNodes,
      executionOrder: optimizedOrder,
    };
  }

  private mergeRedundantTasks(nodes: Map<TaskId, TaskNode>): Map<TaskId, TaskNode> {
    const newNodes = new Map<TaskId, TaskNode>();
    const mergedMap = new Map<string, TaskId>(); // Key: hash of task properties -> TaskId

    const sortedIds = Array.from(nodes.keys());

    for (const id of sortedIds) {
      const node = nodes.get(id)!;
      const taskHash = this.calculateTaskHash(node);

      if (mergedMap.has(taskHash)) {
        const existingId = mergedMap.get(taskHash)!;
        const existingNode = nodes.get(existingId)!;

        // Check if dependencies are compatible (existing node must satisfy current node's deps)
        // For simplicity, we merge if the existing node is already a dependency or has similar deps
        const canMerge = node.dependencies.every(depId => 
          existingNode.dependencies.includes(depId) || depId === existingId
        );

        if (canMerge) {
          // Redirect all tasks that depended on 'id' to 'existingId'
          for (const [otherId, otherNode] of nodes) {
            if (otherNode.dependencies.includes(id)) {
              otherNode.dependencies = otherNode.dependencies.map(d => d === id ? existingId : d);
            }
          }
          continue; // Skip adding this node
        }
      }

      mergedMap.set(taskHash, id);
      newNodes.set(id, node);
    }

    return newNodes;
  }

  private calculateTaskHash(node: TaskNode): string {
    return `${node.action}|${node.serviceId}|${JSON.stringify(node.params)}`;
  }

  private recalculateExecutionOrder(nodes: Map<TaskId, TaskNode>, rootNodes: TaskId[]): TaskId[] {
    const adjList = new Map<TaskId, TaskId[]>();
    const inDegree = new Map<TaskId, number>();
    const order: TaskId[] = [];
    const queue: TaskId[] = [];

    for (const id of Array.from(nodes.keys())) {
      adjList.set(id, []);
      inDegree.set(id, 0);
    }

    for (const [id, node] of nodes) {
      for (const depId of node.dependencies) {
        if (nodes.has(depId)) {
          const neighbors = adjList.get(depId) || [];
          neighbors.push(id);
          adjList.set(depId, neighbors);
          inDegree.set(id, (inDegree.get(id) || 0) + 1);
        }
      }
    }

    for (const [id, degree] of Array.from(inDegree.entries())) {
      if (degree === 0) queue.push(id);
    }

    while (queue.length > 0) {
      const u = queue.shift()!;
      order.push(u);
      const neighbors = adjList.get(u) || [];
      for (const v of neighbors) {
        inDegree.set(v, inDegree.get(v)! - 1);
        if (inDegree.get(v) === 0) queue.push(v);
      }
    }

    return order;
  }
}
