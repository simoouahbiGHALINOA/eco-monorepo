import { ActorCapabilities } from './types.js';

export interface CollaborationEdge {
  trust: number; // 0 to 1
  successfulCollaborations: number;
  lastCollaborated: number;
  efficiencyScore: number; // Measured performance when working together
}

export class CollaborationGraph {
  private edges: Map<string, Map<string, CollaborationEdge>> = new Map();

  /**
   * Updates the relationship between two agents after a collaboration.
   */
  public updateRelationship(agentA: string, agentB: string, success: boolean, efficiency: number = 1.0): void {
    this.setEdge(agentA, agentB, success, efficiency);
    this.setEdge(agentB, agentA, success, efficiency);
  }

  private setEdge(from: string, to: string, success: boolean, efficiency: number): void {
    if (!this.edges.has(from)) {
      this.edges.set(from, new Map());
    }

    const agentEdges = this.edges.get(from)!;
    const edge = agentEdges.get(to) || {
      trust: 0.5,
      successfulCollaborations: 0,
      lastCollaborated: 0,
      efficiencyScore: 0,
    };

    const newSuccesses = edge.successfulCollaborations + (success ? 1 : 0);
    const totalCollabs = newSuccesses + (success ? 0 : 1); // This is a simplification
    
    // Trust increases with success, decreases with failure
    const trustDelta = success ? 0.05 : -0.1;
    const newTrust = Math.max(0, Math.min(1, edge.trust + trustDelta));
    
    // Efficiency is a moving average
    const newEfficiency = (edge.efficiencyScore * edge.successfulCollaborations + efficiency) / (edge.successfulCollaborations + 1 || 1);

    agentEdges.set(to, {
      trust: newTrust,
      successfulCollaborations: newSuccesses,
      lastCollaborated: Date.now(),
      efficiencyScore: newEfficiency,
    });
  }

  public getTrust(agentA: string, agentB: string): number {
    return this.edges.get(agentA)?.get(agentB)?.trust ?? 0.5;
  }

  /**
   * Identifies clusters of agents that have high trust and efficiency together.
   */
  public findEfficientCluster(seedAgentId: string, minTrust: number = 0.7): string[] {
    const cluster: string[] = [seedAgentId];
    const queue = [seedAgentId];
    const visited = new Set([seedAgentId]);

    while (queue.length > 0) {
      const current = queue.shift()!;
      const neighbors = this.edges.get(current);
      
      if (neighbors) {
        for (const [neighborId, edge] of Array.from(neighbors.entries())) {
          if (!visited.has(neighborId) && edge.trust >= minTrust) {
            visited.add(neighborId);
            cluster.push(neighborId);
            queue.push(neighborId);
          }
        }
      }
    }

    return cluster;
  }

  public getCollaborationScore(agentA: string, agentB: string): number {
    const edge = this.edges.get(agentA)?.get(agentB);
    if (!edge) return 0;
    return (edge.trust * 0.6) + (edge.efficiencyScore * 0.4);
  }
}
