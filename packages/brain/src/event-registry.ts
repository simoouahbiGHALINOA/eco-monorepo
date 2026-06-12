import { z } from 'zod';
import { EventType } from './types.js';

export interface EventDefinition {
  schema: z.ZodTypeAny;
  version: string;
  description: string;
  consumers: string[];
}

export class EventRegistry {
  private static instance: EventRegistry;
  private registry: Map<string, EventDefinition> = new Map();

  private constructor() {
    this.initializeCoreEvents();
  }

  public static getInstance(): EventRegistry {
    if (!EventRegistry.instance) {
      EventRegistry.instance = new EventRegistry();
    }
    return EventRegistry.instance;
  }

  private initializeCoreEvents() {
    this.register('USER_CREATED', {
      version: '1.0.0',
      description: 'Triggered when a new user is created in the system',
      schema: z.object({
        userId: z.string().uuid(),
        email: z.string().email(),
        tenantId: z.string(),
      }),
      consumers: ['notification-service', 'analytics-service'],
    });

    this.register('PAYMENT_COMPLETED', {
      version: '1.0.0',
      description: 'Triggered when a payment is successfully processed',
      schema: z.object({
        paymentId: z.string(),
        amount: z.number().positive(),
        currency: z.string().length(3),
        tenantId: z.string(),
      }),
      consumers: ['billing-service', 'tenant-service'],
    });

    this.register('AI_RESPONSE_GENERATED', {
      version: '1.0.0',
      description: 'Triggered when the AI orchestrator generates a response',
      schema: z.object({
        requestId: z.string().uuid(),
        content: z.string(),
        tokensUsed: z.number(),
        tenantId: z.string(),
      }),
      consumers: ['audit-service', 'feedback-service'],
    });

    // Add existing types from types.ts to maintain compatibility
    this.register('system.alert', {
      version: '1.0.0',
      description: 'System level alerts',
      schema: z.object({
        level: z.enum(['info', 'warn', 'error']),
        message: z.string(),
      }),
      consumers: ['monitoring-service'],
    });

    this.register('tenant.created', {
      version: '1.0.0',
      description: 'New tenant registration',
      schema: z.object({
        tenantId: z.string(),
        plan: z.string(),
      }),
      consumers: ['provisioning-service'],
    });
  }

  public register(type: string, definition: EventDefinition) {
    this.registry.set(type, definition);
  }

  public getDefinition(type: string): EventDefinition | undefined {
    return this.registry.get(type);
  }

  public validatePayload(type: string, payload: any) {
    const definition = this.getDefinition(type);
    if (!definition) {
      throw new Error(`Event type ${type} is not registered in the Global Event Registry`);
    }
    return definition.schema.parse(payload);
  }

  public isValidType(type: string): boolean {
    return this.registry.has(type);
  }

  public getRoutingRules() {
    return Array.from(this.registry.entries()).map(([type, def]) => ({
      type,
      version: def.version,
      consumers: def.consumers,
    }));
  }
}

export const eventRegistry = EventRegistry.getInstance();
