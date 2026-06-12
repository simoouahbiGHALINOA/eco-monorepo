import { eventOS } from './event-os-bus.js';
import { Event, EventType } from './types.js';
// @ts-ignore
import { cloudAL } from '@eco/storage';

export interface ServiceStatus {
  id: string;
  name: string;
  version: string;
  status: 'healthy' | 'unhealthy' | 'unknown';
  lastHeartbeat: number;
  capabilities: string[];
}

export interface GlobalState {
  activeServices: Map<string, ServiceStatus>;
  systemLoad: number;
  status: 'operational' | 'degraded' | 'maintenance';
}

export class ControlPlane {
  private state: GlobalState = {
    activeServices: new Map(),
    systemLoad: 0,
    status: 'operational',
  };

  private readonly HEARTBEAT_TIMEOUT = 30000; // 30 seconds

  constructor() {
    this.initHeartbeatMonitor();
  }

  async registerService(service: ServiceStatus) {
    console.log(`[ControlPlane] Registering service: ${service.name} (${service.id})`);
    this.state.activeServices.set(service.id, {
      ...service,
      status: 'healthy',
      lastHeartbeat: Date.now(),
    });
    
    await eventOS.publish('system.service.registered', { serviceId: service.id }, {
      tenantId: 'system',
      timestamp: Date.now(),
      correlationId: crypto.randomUUID(),
    });
  }

  async requestResourceScaling(deploymentId: string, replicas: number) {
    console.log(`[ControlPlane] Requesting scale for ${deploymentId} to ${replicas} replicas`);
    try {
      const result = await cloudAL.compute.scalePods(deploymentId, replicas);
      return result;
    } catch (error: unknown) {
      console.error(`[ControlPlane] Scaling failed: ${error}`);
      throw error;
    }
  }

  async allocateStorage(bucketName: string) {
    console.log(`[ControlPlane] Allocating storage bucket: ${bucketName}`);
    try {
      await cloudAL.storage.createBucket(bucketName);
      return { status: 'created', bucket: bucketName };
    } catch (error: unknown) {
      console.error(`[ControlPlane] Storage allocation failed: ${error}`);
      throw error;
    }
  }

  async updateHeartbeat(serviceId: string) {
    const service = this.state.activeServices.get(serviceId);
    if (service) {
      service.lastHeartbeat = Date.now();
      service.status = 'healthy';
    } else {
      console.warn(`[ControlPlane] Heartbeat received from unknown service: ${serviceId}`);
    }
  }

  private initHeartbeatMonitor() {
    setInterval(() => {
      const now = Date.now();
      this.state.activeServices.forEach((service, id) => {
        if (now - service.lastHeartbeat > this.HEARTBEAT_TIMEOUT && service.status !== 'unhealthy') {
          console.error(`[ControlPlane] Service ${service.name} (${id}) is unresponsive!`);
          service.status = 'unhealthy';
          
          eventOS.publish('system.service.unhealthy', { serviceId: id }, {
            tenantId: 'system',
            timestamp: Date.now(),
            correlationId: crypto.randomUUID(),
          }).catch(err => console.error('Failed to publish unhealthy event', err));
        }
      });
    }, 10000);
  }

  getServiceStatus(serviceId: string): ServiceStatus | undefined {
    return this.state.activeServices.get(serviceId);
  }

  getHealthyServicesByCapability(capability: string): ServiceStatus[] {
    return Array.from(this.state.activeServices.values())
      .filter(s => s.status === 'healthy' && s.capabilities.includes(capability));
  }

  getState(): GlobalState {
    return { ...this.state };
  }
}

export const controlPlane = new ControlPlane();
