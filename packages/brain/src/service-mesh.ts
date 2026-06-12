import { controlPlane, ServiceStatus } from './control-plane.js';
import { eventOS } from './event-os-bus.js';

export type LoadBalancingStrategy = 'RoundRobin' | 'LeastConnections' | 'Weighted';

export interface ServiceInstance extends ServiceStatus {
  address: string;
  port: number;
  weight: number;
  currentConnections: number;
  version: string;
}

export interface RoutingPolicy {
  strategy: LoadBalancingStrategy;
  canaryWeight?: number; // 0 to 1 (e.g., 0.1 for 10% traffic to canary)
  canaryVersion?: string;
  circuitBreaker: {
    failureThreshold: number;
    resetTimeout: number;
    state: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
    failures: number;
    lastFailureTime?: number;
  };
}

export class ServiceMesh {
  private instances: Map<string, ServiceInstance[]> = new Map();
  private policies: Map<string, RoutingPolicy> = new Map();
  private rrIndex: Map<string, number> = new Map();

  constructor() {
    this.init();
  }

  private init() {
    // Sync with ControlPlane periodically or via events
    // We wrap this in a timeout or check to ensure eventOS is connected
    const attemptInit = async () => {
      try {
        await eventOS.waitUntilReady();
        await eventOS.subscribe('system.service.registered', 'service-mesh', async (event) => {
          const payload = event.payload as { serviceId: string };
          const serviceId = payload.serviceId;
          const status = controlPlane.getServiceStatus(serviceId);
          if (status) {
            this.updateInstance(status as any);
          }
        });
      } catch (e: unknown) {
        console.error('[ServiceMesh] Failed to initialize EventBus listeners:', e);
      }
    };
    attemptInit();
  }

  updateInstance(service: ServiceStatus & { address: string, port: number, weight?: number, version?: string }) {
    const name = service.name;
    if (!this.instances.has(name)) {
      this.instances.set(name, []);
      this.rrIndex.set(name, 0);
      this.policies.set(name, {
        strategy: 'RoundRobin',
        circuitBreaker: {
          failureThreshold: 5,
          resetTimeout: 30000,
          state: 'CLOSED',
          failures: 0,
        }
      });
    }
    
    const list = this.instances.get(name)!;
    const idx = list.findIndex(i => i.id === service.id);
    const instance: ServiceInstance = {
      ...service,
      address: service.address,
      port: service.port,
      weight: service.weight || 1,
      version: service.version || '1.0.0',
      currentConnections: 0
    };

    if (idx > -1) list[idx] = instance;
    else list.push(instance);
  }

  async route(serviceName: string): Promise<ServiceInstance> {
    const instances = this.instances.get(serviceName);
    const policy = this.policies.get(serviceName);

    if (!instances || instances.length === 0) {
      throw new Error(`No instances available for service: ${serviceName}`);
    }

    if (!policy) throw new Error(`No routing policy for service: ${serviceName}`);

    // 1. Circuit Breaker Check
    if (policy.circuitBreaker.state === 'OPEN') {
      const now = Date.now();
      if (now - (policy.circuitBreaker.lastFailureTime || 0) > policy.circuitBreaker.resetTimeout) {
        policy.circuitBreaker.state = 'HALF_OPEN';
      } else {
        throw new Error(`Circuit breaker is OPEN for service: ${serviceName}`);
      }
    }

    // 2. Canary Routing
    if (policy.canaryVersion && policy.canaryWeight) {
      if (Math.random() < policy.canaryWeight) {
        const canaryInstances = instances.filter(i => i.version === policy.canaryVersion && i.status === 'healthy');
        if (canaryInstances.length > 0) {
          return this.selectInstance(canaryInstances, policy.strategy, serviceName);
        }
      }
    }

    // 3. Standard Load Balancing
    const healthyInstances = instances.filter(i => i.status === 'healthy');
    if (healthyInstances.length === 0) {
      throw new Error(`No healthy instances for service: ${serviceName}`);
    }

    return this.selectInstance(healthyInstances, policy.strategy, serviceName);
  }

  private selectInstance(instances: ServiceInstance[], strategy: LoadBalancingStrategy, serviceName: string): ServiceInstance {
    switch (strategy) {
      case 'LeastConnections':
        return instances.reduce((prev, curr) => prev.currentConnections < curr.currentConnections ? prev : curr);
      
      case 'Weighted':
        const totalWeight = instances.reduce((sum, i) => sum + i.weight, 0);
        let random = Math.random() * totalWeight;
        for (const inst of instances) {
          random -= inst.weight;
          if (random <= 0) return inst;
        }
        return instances[0];

      case 'RoundRobin':
      default:
        const index = this.rrIndex.get(serviceName) || 0;
        const selected = instances[index % instances.length];
        this.rrIndex.set(serviceName, index + 1);
        return selected;
    }
  }

  async reportFailure(serviceName: string) {
    const policy = this.policies.get(serviceName);
    if (!policy) return;

    policy.circuitBreaker.failures++;
    if (policy.circuitBreaker.failures >= policy.circuitBreaker.failureThreshold) {
      policy.circuitBreaker.state = 'OPEN';
      policy.circuitBreaker.lastFailureTime = Date.now();
      
      await eventOS.publish('system.mesh.circuit-breaker-open', { serviceName }, {
        tenantId: 'system',
        timestamp: Date.now(),
        correlationId: crypto.randomUUID(),
      });
    }
  }

  async reportSuccess(serviceName: string) {
    const policy = this.policies.get(serviceName);
    if (!policy) return;

    if (policy.circuitBreaker.state === 'HALF_OPEN') {
      policy.circuitBreaker.state = 'CLOSED';
      policy.circuitBreaker.failures = 0;
    }
  }

  setPolicy(serviceName: string, policy: Partial<RoutingPolicy>) {
    const current = this.policies.get(serviceName) || {
      strategy: 'RoundRobin',
      circuitBreaker: { failureThreshold: 5, resetTimeout: 30000, state: 'CLOSED', failures: 0 }
    };
    this.policies.set(serviceName, { ...current, ...policy });
  }
}

export const serviceMesh = new ServiceMesh();
