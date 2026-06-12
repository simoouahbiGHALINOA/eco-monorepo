import { 
  optimize_coalition, 
  resolve_conflict 
} from './wasm/rust_coordinator.js';

export interface RustCoordinationInput {
  tasks: {
    id: string;
    action: string;
    dependencies: string[];
  }[];
  agents: {
    id: string;
    specialties: string[];
    actions: string[];
    reputation: number;
  }[];
  collaboration_scores: Record<string, Record<string, number>>;
}

export interface RustCoalitionAssignment {
  agent_id: string;
  assigned_tasks: string[];
}

export interface RustConflictProposal {
  agent_id: string;
  proposal_value: string;
  reputation: number;
}

export class RustCoordinator {
  public static optimizeCoalition(input: RustCoordinationInput): RustCoalitionAssignment[] {
    return optimize_coalition(input);
  }

  public static resolveConflict(proposals: RustConflictProposal[]): string | null {
    return resolve_conflict(proposals);
  }
}
