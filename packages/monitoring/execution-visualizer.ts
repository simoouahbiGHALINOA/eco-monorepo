export interface GraphNode {
  id: string;
  label: string;
  type: 'agent' | 'service' | 'task';
  state: 'idle' | 'active' | 'completed' | 'failed' | 'blocked';
  metrics: {
    latency: number;
    throughput: number;
  };
}

export interface GraphEdge {
  source: string;
  target: string;
  type: 'dependency' | 'communication' | 'control';
  weight: number;
  status: 'healthy' | 'congested' | 'broken';
}

export interface ExecutionGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
  timestamp: number;
}

export class ExecutionVisualizer {
  async exportCurrentState(dag: any, mesh: any): Promise<ExecutionGraph> {
    // In a real implementation, this would map the actual DAG and Mesh objects
    // to the GraphNode and GraphEdge structures.
    
    const nodes: GraphNode[] = [];
    const edges: GraphEdge[] = [];

    // Mocking the conversion from DAG/Mesh to Graph
    if (dag && dag.nodes) {
      dag.nodes.forEach((node: any) => {
        nodes.push({
          id: node.id,
          label: node.name || node.id,
          type: 'task',
          state: node.status || 'idle',
          metrics: { latency: node.latency || 0, throughput: 0 }
        });
      });
    }

    if (mesh && mesh.services) {
      Object.entries(mesh.services).forEach(([id, service]) => {
        nodes.push({
          id,
          label: id,
          type: 'service',
          state: (service as any).circuitBreaker?.state === 'open' ? 'blocked' : 'active',
          metrics: { latency: (service as any).avgLatency || 0, throughput: (service as any).rps || 0 }
        });
      });
    }

    return {
      nodes,
      edges,
      timestamp: Date.now()
    };
  }
}

export const executionVisualizer = new ExecutionVisualizer();
