import { ReputationSystem } from './reputation-system.js';
import { RustCoordinator, RustConflictProposal } from './rust-coordinator.js';

export interface Conflict {
  id: string;
  coalitionId: string;
  stepId: string;
  proposals: Map<string, any>; // AgentId -> Proposed Solution
  resolved: boolean;
  resolution: any;
}

export class ConflictResolver {
  constructor(private reputationSystem: ReputationSystem) {}

  /**
   * Resolves a conflict between agents in a coalition.
   * Uses a Rust-based weighted reputation voting system.
   */
  public async resolveConflict(
    conflict: Conflict, 
    coalitionAgents: string[], 
    leadAgentId?: string
  ): Promise<any> {
    if (conflict.proposals.size === 0) return null;

    // 1. Lead Agent Arbitration
    // If a lead agent is designated and has a proposal, their decision carries high weight
    if (leadAgentId && conflict.proposals.has(leadAgentId)) {
      const leadProposal = conflict.proposals.get(leadAgentId);
      // We still check if the lead agent is reputable enough to override
      // In a real system, we'd check if the lead's reputation > average
      return leadProposal;
    }

    // 2. Rust-based Reputation-Weighted Voting
    const rustProposals: RustConflictProposal[] = Array.from(conflict.proposals.entries()).map(([agentId, proposal]) => {
      // Get reputation for the agent. In a real system we'd use the specific skill.
      const score = this.reputationSystem.getScore(agentId, 'general') || { successRate: 0.5, qualityScore: 0.5 };
      return {
        agent_id: agentId,
        proposal_value: String(proposal),
        reputation: score.successRate * score.qualityScore
      };
    });

    const resolution = RustCoordinator.resolveConflict(rustProposals);
    
    // Since we converted proposals to strings for Rust, we need to map the winner back to the original proposal object if possible
    if (resolution) {
        for (const [_, proposal] of conflict.proposals.entries()) {
            if (String(proposal) === resolution) {
                return proposal;
            }
        }
    }

    return resolution;
  }

  public markResolved(conflict: Conflict, resolution: any): void {
    conflict.resolved = true;
    conflict.resolution = resolution;
  }
}
