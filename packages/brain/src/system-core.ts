import { eventOS } from './event-os-bus.js';
import { Event, EventType } from './types.js';
import { controlPlane, ServiceStatus } from './control-plane.js';
import { executionEngine, Task } from './execution-engine.js';
import { decisionOrchestrator } from './decision-orchestrator.js';

/**
 * Global System Core
 * The central nervous system of the ECO ecosystem.
 */
export class GlobalSystemCore {
  constructor() {
    console.log('[GlobalSystemCore] Initializing System Core...');
  }

  async start() {
    console.log('[GlobalSystemCore] Starting System Core services...');
    
    // The individual components (ControlPlane, ExecutionEngine, DecisionOrchestrator)
    // are already instantiated as singletons and initialize themselves.
    
    // We can add a global health check or system-wide event listener here.
    await eventOS.subscribe('system.core.ping', 'system-core', async (event) => {
      console.log('[GlobalSystemCore] Core is alive and responding');
      await eventOS.publish('system.core.pong', { timestamp: Date.now() }, event.metadata);
    });

    console.log('[GlobalSystemCore] System Core is fully operational.');
  }

  // Helper to register a new service into the system
  async registerService(service: ServiceStatus) {
    return await controlPlane.registerService(service);
  }

  // Helper to trigger a system-wide request
  async handleRequest(request: any) {
    return await eventOS.publish('system.request.handle', { request }, {
      tenantId: request.tenantId || 'system',
      correlationId: crypto.randomUUID(),
      timestamp: Date.now(),
    });
  }
}

export const globalSystemCore = new GlobalSystemCore();
