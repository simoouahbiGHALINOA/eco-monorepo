export interface ReasoningStep {
  id: string;
  thought: string;
  action?: string;
  observation?: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface ReasoningResult {
  finalAnswer: string;
  steps: ReasoningStep[];
  confidence: number;
  durationMs: number;
}

export interface IReasoningEngine {
  process(input: string): Promise<ReasoningResult>;
}

export interface IPlanner {
  plan(goal: string): Promise<ReasoningStep[]>;
}

export interface IVerifier {
  verify(step: ReasoningStep, result: any): Promise<boolean>;
}

export interface ICritic {
  critique(steps: ReasoningStep[]): Promise<string>;
}
