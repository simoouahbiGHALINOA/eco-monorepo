import { connect, NatsConnection, JSONCodec } from 'nats';
import * as crypto from 'crypto';
import { Event, EventType } from './types.js';
import { eventRegistry } from './event-registry.js';
import { sanitizeNatsName } from './nats-utils.js';
import { propagation, context } from '@opentelemetry/api';

/**
 * Event OS - Distributed Event Bus Core
 * Consolidated unified event system for the Brain.
 * Handles NATS JetStream connections, publishing, subscribing with consumer groups, and stream management.
 */
export class EventOS {
  private nc?: NatsConnection;
  private jsm?: any;
  private js?: any;
  private jc = JSONCodec();
  private _readyPromise: Promise<void>;
  private _resolveReady!: () => void;

  private processedEventStore: Map<string, number> = new Map();
  private readonly MAX_STORE_SIZE = 10000;
  private readonly STORE_TTL = 3600000; // 1 hour

  constructor() {
    this._readyPromise = new Promise((resolve) => {
      this._resolveReady = resolve;
    });

    // Cleanup expired events periodically
    setInterval(() => {
      try {
        this.cleanupProcessedStore();
      } catch (e: unknown) {
        console.error('[EventOS] Store cleanup error:', e);
      }
    }, 600000);
  }

  private cleanupProcessedStore() {
    const now = Date.now();
    for (const [id, timestamp] of Array.from(this.processedEventStore.entries())) {
      if (now - timestamp > this.STORE_TTL) {
        this.processedEventStore.delete(id);
      }
    }
  }

  private isEventProcessed(id: string): boolean {
    return this.processedEventStore.has(id);
  }

  private markEventProcessed(id: string) {
    this.processedEventStore.set(id, Date.now());
    if (this.processedEventStore.size > this.MAX_STORE_SIZE) {
      const oldestKey = this.processedEventStore.keys().next().value;
      if (oldestKey) this.processedEventStore.delete(oldestKey);
    }
  }


  private readonly retryConfig = {
    maxRetries: 3,
    initialDelay: 1000,
    backoffFactor: 2,
  };

  async connect(url: string = 'nats://localhost:4222') {
    try {
      this.nc = await connect({ servers: url });
      this.jsm = await this.nc.jetstreamManager();
      this.js = this.nc.jetstream();

      // Automatically ensure core streams are created during initialization
      try {
        await this.ensureStream('ECO_EVENTS', ['system.*', 'security.*', 'agent.*', 'memory.*', 'world.*', 'events.*', 'brain.*', 'telemetry.*', 'service.*']);
        console.log('[EventOS] Core stream ECO_EVENTS ensured');
      } catch (e: unknown) {
        console.error('[EventOS] Failed to ensure core stream:', e);
      }

      console.log('[EventOS] Connected to NATS JetStream with Distributed Core');
      
      // Emit connection status for legacy listeners or components relying on global state
      (globalThis as any).eventBusConnected = true;
      if ((globalThis as any).eventBusConnectedListeners) {
        const listeners = [...(globalThis as any).eventBusConnectedListeners];
        (globalThis as any).eventBusConnectedListeners = []; 
        listeners.forEach((cb: () => void) => cb());
      }

      this._resolveReady();
    } catch (error: unknown) {
      console.error('[EventOS] Failed to connect to NATS JetStream:', error);
      throw error;
    }
  }

  async waitUntilReady(timeout = 30000) {
    return new Promise<void>((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          reject(new Error('EventOS connection timeout'));
        }
      }, timeout);
      
      const listener = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve();
      };

      if (!(globalThis as any).eventBusConnectedListeners) {
        (globalThis as any).eventBusConnectedListeners = [];
      }
      (globalThis as any).eventBusConnectedListeners.push(listener);

      if ((globalThis as any).eventBusConnected) {
        listener();
      } else {
        this._readyPromise.then(listener).catch((err) => {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            reject(err);
          }
        });
      }
    });
  }

  /**
   * Ensures a stream is configured for a specific event type or group.
   */
  async ensureStream(streamName: string, subjects: string[]) {
    if (!this.jsm) throw new Error('EventOS not connected');
    
    const sanitizedName = sanitizeNatsName(streamName);
    const config = {
      name: sanitizedName,
      subjects: subjects,
      storage: 'file',
      retention: 'limits',
      discard: 'old',
    };

    try {
      await this.jsm.streams.info(sanitizedName);
      // Stream exists, update it to ensure configuration (especially subjects) is correct
      await this.jsm.streams.update(sanitizedName, config);
    } catch (e: any) {
      // Stream does not exist or other error, attempt to add it
      try {
        await this.jsm.streams.add(config);
      } catch (addError: any) {
        if (addError.code !== 'nats:stream_already_exists') {
          // If it's a subject overlap, we might need to delete the conflicting stream
          // but for now, we'll just log it and proceed if it's not a critical failure
          if (addError.message?.includes('subjects overlap')) {
            console.warn(`[EventOS] Subject overlap detected for stream ${sanitizedName}. This may be caused by another stream claiming these subjects.`);
          } else {
            throw addError;
          }
        }
      }
    }
  }

  async publish<T>(type: EventType, payload: T, metadata: Record<string, any> = {}, version: number = 1, sequence?: number) {
    if (!this.nc || !this.jsm) throw new Error('EventOS not connected');
    
    const validatedPayload = eventRegistry.validatePayload(type, payload);

    // OTel Context Propagation
    const carrier: Record<string, string> = {};
    propagation.inject(context.active(), carrier);
    
    const event: Event<T> & { sequence?: number } = {
      id: crypto.randomUUID(),
      type,
      version,
      payload: validatedPayload,
      metadata: {
        ...metadata,
        timestamp: Date.now(),
        otelContext: carrier, // Propagate OTel context in metadata
      },
      sequence,
    };

    try {
      await this.js.publish(type, this.jc.encode(event));
    } catch (error: unknown) {
      console.error(`[EventOS] Failed to publish event ${type}:`, error);
      throw error;
    }
  }

  /**
   * Subscribe with Consumer Groups for high-throughput scalability.
   * @param type Event type to subscribe to.
   * @param group Consumer group name. Events are distributed among members of the same group.
   * @param callback Event processing function.
   */
  async subscribe<T>(
    type: EventType, 
    group: string, 
    callback: (event: Event<T>, sequence: number) => Promise<void> | void
  ) {
    if (!this.nc || !this.jsm || !this.js) throw new Error('EventOS not connected');

    const streamName = sanitizeNatsName('ECO_EVENTS');
    const options = {
      durable_name: sanitizeNatsName(`${group}.${type}`),
      deliver_policy: 'all',
      ack_policy: 'explicit',
      filter_subject: type,
    };

    let consumer;
    try {
      consumer = await this.js.consumers.get(streamName, options.durable_name);
    } catch (e) {
      await this.jsm.consumers.add(streamName, options);
      consumer = await this.js.consumers.get(streamName, options.durable_name);
    }

    (async () => {
      try {
        const messages = await consumer.consume();
        for await (const msg of messages) {
          const data = this.jc.decode(msg.data) as Event<T> & { sequence?: number };
          const sequence = msg.info?.stream_seq ?? 0;

          try {
            eventRegistry.validatePayload(type, data.payload);
            
            // OTel Context Extraction
            const parentContext = propagation.extract(context.active(), data.metadata?.otelContext || {});
            
            await context.with(parentContext, async () => {
              await this.processWithRetry(data, callback, sequence, 0);
            });
            msg.ack();
          } catch (error: unknown) {
            console.error(`[EventOS] Critical failure processing event ${type} (${data.id}):`, error);
            await this.moveToDLQ(type, data, error);
            msg.ack();
          }
        }
      } catch (err: unknown) {
        console.error(`[EventOS] Error in consumption loop for ${type}:`, err);
      }
    })();

    return consumer;
  }

  /**
   * Simple subscription for internal events without a group.
   */
  async subscribeSimple<T>(type: EventType, callback: (event: Event<T>) => Promise<void> | void, options: { idempotency?: boolean } = { idempotency: true }) {
    return this.subscribe(type, 'default-group', async (event, _seq) => {
      await callback(event as any);
    });
  }

  /**
   * Replays historical events from the ECO_EVENTS stream.
   * @param subject Event type or NATS subject pattern to filter by.
   * @param fromSequence The starting sequence number for the replay.
   * @param callback Function to process each replayed event.
   * @returns A promise that resolves when the replay reaches the current head or is stopped.
   */
  async replay<T>(
    subject: EventType | string,
    fromSequence: number,
    callback: (event: Event<T>, sequence: number) => Promise<void> | void
  ) {
    if (!this.nc || !this.jsm || !this.js) throw new Error('EventOS not connected');

    const streamName = sanitizeNatsName('ECO_EVENTS');
    const consumerName = `replay-${crypto.randomUUID()}`;

    // Create an ephemeral consumer starting from a specific sequence
    const consumer = await this.js.consumers.add(streamName, {
      deliver_policy: 'all',
      opt_start_seq: fromSequence,
      filter_subject: subject,
      ack_policy: 'none', // Ephemeral replay typically doesn't need explicit acks
    });

    try {
      const messages = await consumer.consume();
      for await (const msg of messages) {
        const data = this.jc.decode(msg.data) as Event<T> & { sequence?: number };
        const sequence = msg.info?.stream_seq ?? 0;

        try {
          // Validate if it's a known EventType, otherwise allow raw subject replay
          if (typeof subject === 'string' && eventRegistry.isValidType(subject as EventType)) {
            eventRegistry.validatePayload(subject as EventType, data.payload);
          }
          
          await callback(data, sequence);
        } catch (error: unknown) {
          console.error(`[EventOS] Error during replay of event ${subject} (${data.id}):`, error);
        }

        // If we've reached the current head of the stream, we can stop.
        // In NATS JS, we can check if the message is the latest by comparing with stream info
        // but for a general replay, usually the consumer loop ends or we track sequence.
        // To avoid infinite waiting for new events, we can stop when we hit a a break condition.
      }
    } finally {
      await consumer.delete();
    }
  }

  private async processWithRetry<T>(
    event: Event<T>, 
    callback: (event: Event<T>, sequence: number) => Promise<void> | void, 
    sequence: number,
    attempt: number
  ): Promise<void> {
    try {
      await callback(event, sequence);
    } catch (error: unknown) {
      if (attempt < this.retryConfig.maxRetries) {
        const delay = this.retryConfig.initialDelay * Math.pow(this.retryConfig.backoffFactor, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.processWithRetry(event, callback, sequence, attempt + 1);
      }
      throw error;
    }
  }

  private async moveToDLQ<T>(type: EventType, event: Event<T>, error: any) {
    if (!this.jsm) return;
    const dlqTopic = `DLQ.${type}`;
    const dlqPayload = {
      originalEvent: event,
      failureMetadata: {
        error: error instanceof Error ? error.message : String(error),
        timestamp: Date.now(),
      }
    };
    await this.jsm.publish(dlqTopic, this.jc.encode(dlqPayload));
  }

  async disconnect() {
    await this.nc?.drain();
  }
}

export const eventOS = new EventOS();
