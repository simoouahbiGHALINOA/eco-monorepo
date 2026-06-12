export type ResourceUnit = 'TFLOP' | 'GFLOPS' | 'CORE' | 'GB' | 'MB' | 'GBPS' | 'MBPS';

export interface ComputeResource {
  id: string;
  type: 'GPU' | 'CPU';
  capacity: number;
  unit: ResourceUnit;
  available: number;
  utilization: number; // 0 to 1
}

export interface ResourceBundle {
  gpu?: ComputeResource[];
  cpu?: ComputeResource[];
  memory: ComputeResource[];
  bandwidth: ComputeResource[];
}

export interface ResourceRequirement {
  minGpu?: number;
  minCpu?: number;
  minMemory: number;
  minBandwidth: number;
  priority: number;
}
