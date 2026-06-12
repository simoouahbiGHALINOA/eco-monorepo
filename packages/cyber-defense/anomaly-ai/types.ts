export interface BehaviorProfile {
  userId: string;
  baselineMetrics: Record<string, number>;
  currentMetrics: Record<string, number>;
  lastUpdated: Date;
}

export interface ThreatScore {
  score: number; // 0 to 1
  confidence: number;
  indicators: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface AnomalyTrigger {
  id: string;
  metric: string;
  threshold: number;
  operator: 'gt' | 'lt' | 'eq';
  action: 'alert' | 'block' | 'challenge';
}

export interface AnomalyDetectionEngine {
  analyzeBehavior(profile: BehaviorProfile): Promise<ThreatScore>;
  evaluateTrigger(trigger: AnomalyTrigger, value: number): boolean;
  trainBaseline(userId: string, data: any[]): Promise<void>;
}
