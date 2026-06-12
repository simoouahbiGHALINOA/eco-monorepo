export interface ReputationScore {
  trustworthiness: number; // 0-1
  competence: number; // 0-1
  reliability: number; // 0-1
  influence: number; // 0-1
}

export interface SocialBond {
  agentA: string;
  agentB: string;
  trustLevel: number; // -1 to 1
  interactionHistoryCount: number;
  lastInteractionDate: Date;
  bondType: 'ally' | 'neutral' | 'rival' | 'mentor' | 'mentee';
}

export interface SocialHierarchy {
  rank: number;
  title: string;
  subordinates: string[]; // Agent IDs
  superiors: string[]; // Agent IDs
  authorityScope: string[]; // Areas of influence
}

export interface SocialDynamicState {
  reputations: Map<string, ReputationScore>; // Agent ID -> Score
  bonds: SocialBond[];
  hierarchies: Map<string, SocialHierarchy>; // Agent ID -> Hierarchy
}
