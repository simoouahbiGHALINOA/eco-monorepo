import { AgentRoleType } from './roles';

export interface CollaborationAgreement {
  id: string;
  participants: string[]; // Agent IDs
  objective: string;
  resourceCommitments: Record<string, number>; // Agent ID -> Resource amount
  duration: number; // Ticks or time
  status: 'proposed' | 'active' | 'completed' | 'breached';
}

export interface Conflict {
  id: string;
  involvedAgents: string[];
  disputedResource: string;
  conflictingObjectives: string[];
  severity: number; // 0-1
  resolutionStatus: 'pending' | 'resolved' | 'escalated';
}

export interface ResolutionProposal {
  proposalId: string;
  conflictId: string;
  proposedBy: string;
  terms: string;
  compensation: Record<string, number>;
}

export interface GovernancePolicy {
  policyId: string;
  version: string;
  rules: Record<string, string>;
  enforcementLevel: 'soft' | 'hard';
  lastUpdated: Date;
}

export interface CollectiveGoal {
  goalId: string;
  description: string;
  priority: number;
  currentProgress: number; // 0-1
  assignedRoles: AgentRoleType[];
  deadline: Date;
}

export interface CivilizationState {
  activeGoals: CollectiveGoal[];
  activeAgreements: CollaborationAgreement[];
  pendingConflicts: Conflict[];
  currentPolicies: GovernancePolicy[];
}
