import { ServiceId, AgentId, ServiceInstance, ServiceRegistry, MeshRequest, MeshResponse } from './types.js';

export class ProxyRouter {
  private registry: ServiceRegistry;
  private roundRobinIndex: Map<ServiceId, number> = new Map();

  constructor(registry: ServiceRegistry) {
    this.registry = registry;
  }

  async route(request: MeshRequest): Promise<MeshResponse> {
    const traceId = request.traceId || `trace-${Math.random().toString(36).substr(2, 9)}`;
    const serviceInstances = this.registry.instances.get(request.service);

    if (!serviceInstances || serviceInstances.length === 0) {
      throw new Error(`Service ${request.service} not found in registry`);
    }

    const instance = this.selectInstance(request.service, serviceInstances);
    
    const startTime = Date.now();
    try {
      // In a real implementation, this would be an actual network call to the agent/process
      const result = await this.dispatch(instance, request, traceId);
      return {
        requestId: request.id,
        payload: result,
        status: 'success',
        latency: Date.now() - startTime,
      };
    } catch (error) {
      return {
        requestId: request.id,
        payload: error instanceof Error ? error.message : String(error),
        status: 'failure',
        latency: Date.now() - startTime,
      };
    }
  }

  private selectInstance(serviceId: ServiceId, instances: ServiceInstance[]): ServiceInstance {
    // Simple Round Robin Load Balancing
    const index = this.roundRobinIndex.get(serviceId) || 0;
    const instance = instances[index % instances.length];
    this.roundRobinIndex.set(serviceId, index + 1);
    return instance;
  }

  private async dispatch(instance: ServiceInstance, request: MeshRequest, traceId: string): Promise<any> {
    // Mock dispatch logic
    return {
      deliveredTo: instance.id,
      traceId,
      data: `Processed ${request.payload} by ${instance.id}`
    };
  }

  updateRegistry(newRegistry: ServiceRegistry) {
    this.registry = newRegistry;
  }
}
