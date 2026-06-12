export interface ScalingPolicy {
  minNodes: number;
  maxNodes: number;
  thresholdCpu: number; // e.g. 0.8 for 80%
  thresholdGpu: number;
}

export interface Autoscaler {
  scaleUp(): Promise<void>;
  scaleDown(): Promise<void>;
  evaluate(currentUtilization: number): Promise<void>;
}

export class ComputeAutoscaler implements Autoscaler {
  constructor(private policy: ScalingPolicy) {}

  async evaluate(utilization: number): Promise<void> {
    if (utilization > this.policy.thresholdCpu) {
      await this.scaleUp();
    } else if (utilization < this.policy.thresholdCpu / 2) {
      await this.scaleDown();
    }
  }

  async scaleUp(): Promise<void> {
    console.log('Scaling up compute nodes...');
  }

  async scaleDown(): Promise<void> {
    console.log('Scaling down compute nodes...');
  }
}
