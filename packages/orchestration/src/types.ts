export interface DeploymentConfig {
  id: string;
  name: string;
  roles: string[];
  quotas: {
    cpu: number;
    gpu: number;
    memory: number;
  };
  status: 'deploying' | 'active' | 'failed' | 'scaling';
  createdAt: Date;
}

export interface AgentHealth {
  agentId: string;
  role: string;
  cpuUsage: number;
  gpuUsage: number;
  memoryUsage: number;
  status: 'healthy' | 'degraded' | 'critical';
  lastHeartbeat: Date;
}

export interface OrchestrationError {
  code: string;
  message: string;
  timestamp: Date;
}
