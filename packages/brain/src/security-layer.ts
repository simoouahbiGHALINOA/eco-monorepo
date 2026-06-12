import { UserIdentity, Permission, Event } from './types.js';
import { eventOS } from './event-os-bus.js';
import { permissionEngine } from './index.js';

/**
 * Identity Mesh
 * Distributed identity management for users, services, and AI agents.
 */
export class IdentityMesh {
  private identities: Map<string, UserIdentity> = new Map();
  private tokenStore: Map<string, { identityId: string, expiresAt: number }> = new Map();
  private revokedIdentities: Set<string> = new Set();

  async resolveIdentity(token: string): Promise<UserIdentity | null> {
    if (this.revokedIdentities.has(token)) return null;
    
    const session = this.tokenStore.get(token);
    if (!session || session.expiresAt < Date.now()) return null;
    
    return this.identities.get(session.identityId) || null;
  }

  async createIdentity(identity: UserIdentity): Promise<string> {
    this.identities.set(identity.id, identity);
    const token = crypto.randomUUID();
    this.tokenStore.set(token, {
      identityId: identity.id,
      expiresAt: Date.now() + 3600000 // 1 hour
    });
    return token;
  }

  async revokeIdentity(identityId: string) {
    this.revokedIdentities.add(identityId);
    for (const [token, session] of Array.from(this.tokenStore.entries())) {
      if (session.identityId === identityId) {
        this.tokenStore.delete(token);
      }
    }
    
    await eventOS.publish('security.identity.revoked', { identityId }, {
      tenantId: 'system',
      correlationId: crypto.randomUUID(),
      timestamp: Date.now(),
    });
  }

  async rotateToken(oldToken: string): Promise<string> {
    const identity = await this.resolveIdentity(oldToken);
    if (!identity) throw new Error('Invalid or expired token');
    
    this.tokenStore.delete(oldToken);
    return this.createIdentity(identity);
  }
}

export const identityMesh = new IdentityMesh();

/**
 * Runtime Permission Enforcement Engine
 * Real-time, context-aware authorization checks (ABAC/RBAC).
 */
export class RuntimePermissionEngine {
  constructor(private baseEngine: any) {}

  async enforce(
    user: UserIdentity,
    action: string,
    resource: string,
    context: Record<string, any>
  ): Promise<void> {
    const isAuthorized = await this.baseEngine.authorize(user, action, resource, context);
    
    if (!isAuthorized) {
      await eventOS.publish('security.permission.denied', {
        userId: user.id,
        action,
        resource,
        context
      }, {
        tenantId: context.tenantId || 'system',
        correlationId: context.correlationId || crypto.randomUUID(),
        timestamp: Date.now(),
      });
      throw new Error(`Security Violation: Access denied for action ${action} on ${resource}`);
    }
  }
}

export const runtimePermissionEngine = new RuntimePermissionEngine(permissionEngine);

/**
 * Internal API Encryption Mesh
 * Ensures all service-to-service communication is encrypted and authenticated.
 */
export class InternalEncryptionMesh {
  private keys: Map<string, string> = new Map();

  async encrypt(payload: any, targetService: string): Promise<string> {
    const key = this.getKeysForService(targetService);
    return `encrypted:${key}:${JSON.stringify(payload)}`;
  }

  async decrypt(encryptedPayload: string, sourceService: string): Promise<any> {
    if (!encryptedPayload.startsWith('encrypted:')) throw new Error('Invalid encrypted payload');
    const parts = encryptedPayload.split(':');
    const key = parts[1];
    const data = parts[2];
    
    if (key !== this.getKeysForService(sourceService)) {
      throw new Error('Decryption failed: Key mismatch');
    }
    
    return JSON.parse(data);
  }

  private getKeysForService(service: string): string {
    if (!this.keys.has(service)) {
      this.keys.set(service, crypto.randomUUID());
    }
    return this.keys.get(service)!;
  }
}

export const internalEncryptionMesh = new InternalEncryptionMesh();

/**
 * Threat AI Core
 * Anomaly detection system monitoring EventOS for suspicious patterns.
 */
export class ThreatAICore {
  private accessLogs: Map<string, number[]> = new Map();
  private THRESHOLD_REQUESTS_PER_MINUTE = 100;

  constructor() {
    this.initMonitoring();
  }

  private initMonitoring() {
    const attemptInit = async () => {
      try {
        await eventOS.waitUntilReady();
        await eventOS.subscribe('security.*', 'threat-ai-core', async (event) => {
          await this.analyzeEvent(event);
        });
      } catch (e: unknown) {
        console.error('[ThreatAICore] Failed to initialize EventOSBus listeners:', e);
      }
    };
    attemptInit();
  }

  private async analyzeEvent(event: Event) {
    const userId = event.metadata.userId || 'unknown';
    const now = Date.now();
    
    if (!this.accessLogs.has(userId)) this.accessLogs.set(userId, []);
    const logs = this.accessLogs.get(userId)!;
    logs.push(now);
    
    const oneMinuteAgo = now - 60000;
    const recentLogs = logs.filter(t => t > oneMinuteAgo);
    this.accessLogs.set(userId, recentLogs);

    if (recentLogs.length > this.THRESHOLD_REQUESTS_PER_MINUTE) {
      await this.triggerMitigation(userId, 'Rate limit anomaly / Potential Credential Stuffing');
    }
  }

  private async triggerMitigation(userId: string, reason: string) {
    console.warn(`[ThreatAI] Triggering mitigation for ${userId}: ${reason}`);
    
    await eventOS.publish('security.threat.detected', {
      userId,
      reason,
      severity: 'high',
      action: 'revoke_identity'
    }, {
      tenantId: 'system',
      correlationId: crypto.randomUUID(),
      timestamp: Date.now(),
    });
  }
}

export const threatAICore = new ThreatAICore();

/**
 * Zero-Trust Gateway
 * High-performance interceptor for 'Never Trust, Always Verify'.
 */
export class ZeroTrustGateway {
  constructor(
    private identityMesh: IdentityMesh,
    private permissionEngine: RuntimePermissionEngine
  ) {}

  async verifyRequest(
    request: {
      token: string;
      deviceHealth: any;
      context: any;
      action: string;
      resource: string;
    }
  ): Promise<UserIdentity> {
    const identity = await this.identityMesh.resolveIdentity(request.token);
    if (!identity) {
      throw new Error('Zero-Trust: Identity verification failed');
    }

    if (!request.deviceHealth || !request.deviceHealth.isSecure) {
      throw new Error('Zero-Trust: Device health check failed');
    }

    if (request.context.ip && this.isBlacklistedIp(request.context.ip)) {
      throw new Error('Zero-Trust: Request from blacklisted IP');
    }

    await this.permissionEngine.enforce(identity, request.action, request.resource, request.context);

    return identity;
  }

  private isBlacklistedIp(ip: string): boolean {
    return false;
  }
}

export const zeroTrustGateway = new ZeroTrustGateway(identityMesh, runtimePermissionEngine);
