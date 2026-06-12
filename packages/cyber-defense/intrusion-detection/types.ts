export interface NetworkEvent {
  timestamp: Date;
  sourceIp: string;
  destinationIp: string;
  port: number;
  protocol: 'TCP' | 'UDP' | 'ICMP' | 'HTTP' | 'HTTPS';
  payloadSize: number;
  payloadHash?: string;
  metadata: Record<string, any>;
}

export interface AttackPattern {
  id: string;
  name: string;
  signature: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'brute-force' | 'sql-injection' | 'xss' | 'ddos' | 'privilege-escalation';
}

export interface IntrusionAlert {
  id: string;
  patternId: string;
  event: NetworkEvent;
  confidence: number;
  timestamp: Date;
}

export interface IntrusionDetectionEngine {
  monitorEvent(event: NetworkEvent): Promise<IntrusionAlert | null>;
  matchPattern(event: NetworkEvent, pattern: AttackPattern): boolean;
  getActiveAlerts(): Promise<IntrusionAlert[]>;
}
