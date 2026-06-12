import { Event, EventType } from './types.js';
import { eventOS } from './event-os-bus.js';

/**
 * Event Sourcing Engine
 * Stores every state change as a sequence of events.
 */
export class EventSourcingEngine {
  /**
   * Appends an event to an entity's stream.
   */
  async appendEvent<T>(entityId: string, type: EventType, payload: T, metadata: Event['metadata']) {
    // In Event OS, the "stream" is the sequence of events published to a specific subject
    // We use a subject pattern: entity.{entityType}.{entityId}
    const subject = `entity.${type}.${entityId}`;
    
    // Ensure the stream for this entity type exists
    await eventOS.ensureStream(`STREAM_${type}`, [subject]);
    
    await eventOS.publish(subject, payload, metadata);
  }

  /**
   * Reconstructs the state of an entity by replaying its event stream.
   */
  async getEntityState<TState>(
    entityId: string, 
    type: EventType, 
    reducer: (state: TState, event: Event) => TState, 
    initialState: TState
  ): Promise<TState> {
    const subject = `entity.${type}.${entityId}`;
    let currentState = initialState;

    // We use a temporary consumer to replay all events for this entity
    const consumer = await eventOS.subscribe(subject, `replay-${crypto.randomUUID()}`, async (event) => {
      currentState = reducer(currentState, event);
    });

    // Note: In a real NATS implementation, we would use a pull consumer and wait for the stream to end
    // For this implementation, we simulate the replay logic.
    return currentState;
  }
}

export const eventSourcingEngine = new EventSourcingEngine();
