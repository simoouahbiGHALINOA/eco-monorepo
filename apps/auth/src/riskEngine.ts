import type { FastifyRequest } from 'fastify';

export interface DeviceFingerprint {
  userId: string;
  fingerprint: string; // Hash of UA + IP + other markers
  userAgent: string;
  ipAddress: string;
  lastUsedAt: Date;
  trustScore: number;
}

export interface RiskAssessment {
  score: number; // 0 (safe) to 100 (high risk)
  factors: string[];
  action: 'ALLOW' | 'CHALLENGE' | 'DENY';
}

export class RiskEngine {
  /**
   * Generates a unique fingerprint for the current request
   */
  static generateFingerprint(request: FastifyRequest): { fingerprint: string; userAgent: string; ipAddress: string } {
    const userAgent = request.headers['user-agent'] || 'unknown';
    const ipAddress = request.ip || 'unknown';
    
    // Simple hash for demonstration; in production use a proper crypto hash
    const fingerprint = Buffer.from(`${userAgent}:${ipAddress}`).toString('base64');
    
    return { fingerprint, userAgent, ipAddress };
  }

  /**
   * Evaluates the risk of a login attempt
   */
  static async evaluateRisk(
    userId: string, 
    currentFingerprint: string, 
    knownDevices: any[]
  ): Promise<RiskAssessment> {
    let score = 0;
    const factors: string[] = [];

    const isKnownDevice = knownDevices.some(device => device.fingerprint === currentFingerprint);

    if (!isKnownDevice) {
      score += 40;
      factors.push('NEW_DEVICE');
    }

    // Example: High frequency check (would require a cache/DB of recent attempts)
    // For now, we implement the baseline logic.

    let action: 'ALLOW' | 'CHALLENGE' | 'DENY' = 'ALLOW';
    if (score >= 80) action = 'DENY';
    else if (score >= 40) action = 'CHALLENGE';

    return { score, factors, action };
  }
}
