export type IdentityLevel = 'unverified' | 'basic' | 'verified' | 'trusted' | 'privileged';

export interface IdentityContext {
  userId: string;
  roles: string[];
  permissions: string[];
  authMethod: 'mfa' | 'biometric' | 'token' | 'password';
  trustScore: number;
  lastVerified: Date;
}

export interface AccessPolicy {
  id: string;
  resource: string;
  requiredIdentityLevel: IdentityLevel;
  requiredPermissions: string[];
  conditions: Record<string, any>;
  action: 'allow' | 'deny' | 'challenge';
}

export interface ZeroTrustEngine {
  verifyIdentity(context: IdentityContext): Promise<boolean>;
  evaluateAccess(context: IdentityContext, policy: AccessPolicy): Promise<boolean>;
  updateTrustScore(userId: string, delta: number): Promise<void>;
}

export interface ContinuousAuthenticationPolicy {
  intervalMs: number;
  triggerEvents: string[];
  reverificationRequired: boolean;
}
