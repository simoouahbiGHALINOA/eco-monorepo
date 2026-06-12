import { Node, Edge, GraphQuery, TraversalResult } from './types.js';

export class GraphEngine {
  private nodes: Map<string, Node> = new Map();
  private edges: Map<string, Edge> = new Map();
  private adjacencyList: Map<string, Set<string>> = new Map();

  addNode(node: Node): void {
    this.nodes.set(node.id, node);
    if (!this.adjacencyList.has(node.id)) {
      this.adjacencyList.set(node.id, new Set());
    }
  }

  addEdge(edge: Edge): void {
    if (!this.nodes.has(edge.sourceId) || !this.nodes.has(edge.targetId)) {
      throw new Error(`Source or target node not found: ${edge.sourceId} -> ${edge.targetId}`);
    }
    this.edges.set(edge.id, edge);
    
    if (!this.adjacencyList.has(edge.sourceId)) {
      this.adjacencyList.set(edge.sourceId, new Set());
    }
    this.adjacencyList.get(edge.sourceId)!.add(edge.id);
  }

  removeNode(id: string): void {
    this.nodes.delete(id);
    this.adjacencyList.delete(id);
    
    // Remove all edges connected to this node
    for (const [edgeId, edge] of Array.from(this.edges.entries())) {
      if (edge.sourceId === id || edge.targetId === id) {
        this.edges.delete(edgeId);
        if (this.adjacencyList.has(edge.sourceId)) {
          this.adjacencyList.get(edge.sourceId)?.delete(edgeId);
        }
      }
    }
  }

  findNodes(criteria: Partial<Node> | Record<string, any>): Node[] {
    const results: Node[] = [];
    for (const node of Array.from(this.nodes.values())) {
      let match = true;
      for (const [key, value] of Object.entries(criteria)) {
        if (key in node) {
          if ((node as any)[key] !== value) {
            match = false;
            break;
          }
        } else if (node.properties && node.properties[key] === value) {
          // check properties
        } else {
          match = false;
          break;
        }
      }
      if (match) results.push(node);
    }
    return results;
  }

  traverse(startNodeId: string, relationType?: string, depth: number = 1): TraversalResult {
    if (!this.nodes.has(startNodeId)) {
      throw new Error(`Start node not found: ${startNodeId}`);
    }

    const visitedNodes = new Set<string>();
    const visitedEdges = new Set<string>();
    const resultNodes: Node[] = [];
    const resultEdges: Edge[] = [];
    const path: string[] = [];

    const queue: { id: string, d: number }[] = [{ id: startNodeId, d: 0 }];
    visitedNodes.add(startNodeId);

    while (queue.length > 0) {
      const { id, d } = queue.shift()!;
      const node = this.nodes.get(id)!;
      resultNodes.push(node);
      path.push(id);

      if (d < depth) {
        const edgeIds = this.adjacencyList.get(id);
        if (edgeIds) {
          for (const edgeId of edgeIds) {
            const edge = this.edges.get(edgeId)!;
            if (!relationType || edge.relationType === relationType) {
              visitedEdges.add(edgeId);
              resultEdges.push(edge);
              if (!visitedNodes.has(edge.targetId)) {
                visitedNodes.add(edge.targetId);
                queue.push({ id: edge.targetId, d: d + 1 });
              }
            }
          }
        }
      }
    }

    return {
      nodes: resultNodes,
      edges: resultEdges,
      path: path
    };
  }
}
