export interface DecisionStep {
  stepId: string;
  timestamp: number;
  nodeId: string;
  agentId: string;
  input: any;
  output: any;
  resourceCost: {
    cpu: number;
    gpu: number;
    tokens: number;
  };
  decisionLogic: string;
  status: 'success' | 'failure' | 'retry';
}

export interface DecisionTrace {
  traceId: string;
  intentId: string;
  steps: DecisionStep[];
  startTime: number;
  endTime?: number;
}

export class DecisionReplaySystem {
  private traces: Map<string, DecisionTrace> = new Map();

  recordStep(traceId: string, step: DecisionStep) {
    const trace = this.traces.get(traceId) || {
      traceId,
      intentId: '',
      steps: [],
      startTime: Date.now(),
    };
    trace.steps.push(step);
    this.traces.set(traceId, trace);
  }

  async replayTrace(traceId: string) {
    const trace = this.traces.get(traceId);
    if (!trace) throw new Error(`Trace ${traceId} not found`);
    
    console.log(`Replaying Trace: ${traceId}`);
    for (const step of trace.steps) {
      console.log(`[${new Date(step.timestamp).toISOString()}] Node ${step.nodeId} -> Agent ${step.agentId}`);
      console.log(`Input:`, step.input);
      console.log(`Output:`, step.output);
      console.log(`Cost: CPU ${step.resourceCost.cpu}, GPU ${step.resourceCost.gpu}, Tokens ${step.resourceCost.tokens}`);
      console.log(`---`);
    }
    return trace;
  }

  getTrace(traceId: string) {
    return this.traces.get(traceId);
  }

  clearTraces() {
    this.traces.clear();
  }
}

export const decisionReplay = new DecisionReplaySystem();
