import { ExecutionGraph, TaskNode } from '../compiler/types.js';
import { ReputationSystem } from './reputation-system.js';
import { CollaborationGraph } from './collaboration-graph.js';
import { ActorCapabilities } from './types.js';
import { RustCoordinator, RustCoordinationInput } from './rust-coordinator.js';

export interface Coalition {
  id: string;
  agents: Map<string, { agentId: string, assignedTasks: string[] }>;
  graph: ExecutionGraph;
  status: 'forming' | 'active' | 'settling' | 'dissolved';
  createdAt: number;
}

export class CoalitionEngine {
  constructor(
    private reputationSystem: ReputationSystem,
    private collaborationGraph: CollaborationGraph
  ) {}

  /**
   * Forms a coalition of agents to execute a given DAG.
   * Optimizes for skill coverage and historical collaboration efficiency using the Rust Coordinator.
   */
  public async formCoalition(
    graph: ExecutionGraph, 
    availableAgents: Map<string, ActorCapabilities>
  ): Promise<Coalition | null> {
    // 1. Prepare data for the Rust Coordinator
    const tasks: RustCoordinationInput['tasks'] = Array.from(graph.nodes.values()).map(node => ({
      id: Array.from(graph.nodes.entries()).find(([id, n]) => n === node)![0],
      action: node.action,
      dependencies: graph.executionOrder.filter(id => 
        graph.nodes.get(id) && graph.nodes.get(id)!.dependencies.includes(node.id) // This is inverse, usually dependencies are the prerequisites
      )
    }));

    const agents: RustCoordinationInput['agents'] = Array.from(availableAgents.entries()).map(([id, caps]) => {
      // Calculate a general reputation score for the agent
      let avgRep = 0;
      const skills = this.reputationSystem.getScore(id, 'general') || { successRate: 0.5, qualityScore: 0.5 };
      avgRep = skills.successRate * skills.qualityScore;

      return {
        id,
        specialties: caps.specialties,
        actions: caps.actions,
        reputation: avgRep,
      };
    });

    const collaborationScores: RustCoordinationInput['collaboration_scores'] = {};
    for (const agentId of availableAgents.keys()) {
      collaborationScores[agentId] = {};
      for (const otherId of availableAgents.keys()) {
        if (agentId !== otherId) {
          collaborationScores[agentId][otherId] = this.collaborationGraph.getCollaborationScore(agentId, otherId);
        }
      }
    }

    // 2. Delegate heavy lifting to Rust
    const assignments = RustCoordinator.optimizeCoalition({
      tasks,
      agents,
      collaboration_scores: collaborationScores
    });

    if (!assignments || assignments.length === 0) return null;

    // 3. Reconstruct the Coalition object
    const coalitionAgents = new Map<string, { agentId: string, assignedTasks: string[] }>();
    for (const assignment of assignments) {
      coalitionAgents.set(assignment.agent_id, { 
        agentId: assignment.agent_id, 
        assignedTasks: assignment.assigned_tasks 
      });
    }

    // Verify if all critical tasks are covered (Simplified check)
    const coveredTasks = new Set<string>();
    for (const agent of assignments) {
      agent.assigned_tasks.forEach(t => coveredTasks.add(t));
    }
    
    if (coveredTasks.size < graph.nodes.size) {
        // If not all tasks covered, we might still return it, but the Rust logic’s failure 
        // to find an agent for a task is essentially a failure to form a complete coalition.
        // Depending on the requirement, we can return null or a partial coalition.
        // For consistency with previous implementation, return null if cannot cover all.
        return null;
    }

    return {
      id: `coalition_${Date.now()}`,
      agents: coalitionAgents,
      graph,
      status: 'forming',
      createdAt: Date.now(),
    };
  }

  public async transitionStatus(coalition: Coalition, nextStatus: Coalition['status']): Promise<void> {
    coalition.status = nextStatus;
    if (nextStatus === 'dissolved') {
      // Final cleanup logic
    }
  }

  public async distributeTasks(coalition: Coalition): Promise<Map<string, string[]>> {
    const distribution = new Map<string, string[]>();
    for (const [agentId, data] of Array.from(coalition.agents.entries())) {
      distribution.set(agentId, data.assignedTasks);
    }
    return distribution;
  }
}
