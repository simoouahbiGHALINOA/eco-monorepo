export type ServiceId = string;
export type AgentId = string;

export interface MeshRequest {
  id: string;
  service: ServiceId;
  payload: any;
  traceId: string;
  timestamp: number;
}

export interface MeshResponse {
  requestId: string;
  payload: any;
  status: 'success' | 'failure' | 'circuit-broken';
  latency: number;
}

export interface ServiceInstance {
  id: AgentId;
  address: string;
  status: 'healthy' | 'unhealthy' | 'draining';
  lastSeen: number;
  currentLoad: number;
  latency: number;
}

export interface ServiceRegistry {
  instances: Map<ServiceId, ServiceInstance[]>;
}
