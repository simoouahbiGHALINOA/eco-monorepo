export type EntityState = 'PENDING' | 'SCHEDULED' | 'RUNNING' | 'SUSPENDED' | 'COMPLETED' | 'FAILED' | 'IDLE' | 'KILLED' | 'ERROR';

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface ResourceRequirements {
  cpu?: number; // Percentage or units
  gpu?: number; // Percentage or units
  memory?: number; // MB
  timeLimit?: number; // ms
}

export interface EntityQuota {
  maxCpu: number;
  maxGpu: number;
  maxMemory: number;
}

export interface ExecutionTask {
  id: string;
  priority: Priority;
  requirements: ResourceRequirements;
  action: () => Promise<any>;
  createdAt: number;
  entityId?: string; // Added to link task to an economic entity
}

export interface EntityMetadata {
  id: string;
  state: EntityState;
  priority: Priority;
  resources: ResourceRequirements;
}
