import { IdentityContext } from '../zero-trust/types';
import { ThreatScore } from '../anomaly-ai/types';
import { IntrusionAlert } from '../intrusion-detection/types';

export type DefenseAction = 
  | { type: 'ISOLATE_NODE'; nodeId: string; durationMs: number }
  | { type: 'REVOKE_TOKEN'; tokenId: string; reason: string }
  | { type: 'TRIGGER_MFA'; userId: string; method: 'email' | 'sms' | 'app' }
  | { type: 'BLOCK_IP'; ip: string; durationMs: number }
  | { type: 'NOTIFY_ADMIN'; severity: 'low' | 'medium' | 'high' | 'critical'; message: string };

export interface DefensePolicy {
  id: string;
  name: string;
  trigger: {
    threatScoreThreshold?: number;
    intrusionPatternId?: string;
    identityLevelRequired?: string;
  };
  actions: DefenseAction[];
  priority: number;
}

export interface DefenseOrchestrator {
  executePolicy(policy: DefensePolicy, context: {
    identity?: IdentityContext;
    threat?: ThreatScore;
    alert?: IntrusionAlert;
  }): Promise<DefenseAction[]>;
  
  evaluateThreats(context: any): Promise<DefenseAction[]>;
}
