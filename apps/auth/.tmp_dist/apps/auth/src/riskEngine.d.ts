import type { FastifyRequest } from 'fastify';
export interface DeviceFingerprint {
    userId: string;
    fingerprint: string;
    userAgent: string;
    ipAddress: string;
    lastUsedAt: Date;
    trustScore: number;
}
export interface RiskAssessment {
    score: number;
    factors: string[];
    action: 'ALLOW' | 'CHALLENGE' | 'DENY';
}
export declare class RiskEngine {
    /**
     * Generates a unique fingerprint for the current request
     */
    static generateFingerprint(request: FastifyRequest): {
        fingerprint: string;
        userAgent: string;
        ipAddress: string;
    };
    /**
     * Evaluates the risk of a login attempt
     */
    static evaluateRisk(userId: string, currentFingerprint: string, knownDevices: any[]): Promise<RiskAssessment>;
}
