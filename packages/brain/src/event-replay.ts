import { Event, EventType } from './types.js';
import { eventOS } from './event-os-bus.js';

/**
 * Event Replay Engine
 * Mechanism to 'replay' events from a specific point in time or sequence number.
 */
export class EventReplayEngine {
  /**
   * Replays events for a specific subject starting from a sequence number.
   */
  async replayFromSequence<T>(
    subject: string, 
    startSequence: number, 
    callback: (event: Event<T>, sequence: number) => Promise<void> | void
  ) {
    if (!eventOS) throw new Error('EventOSBus not initialized');

    // We create a transient consumer that starts from a specific sequence
    // In NATS JetStream, this is done via the 'opt_start_seq' in consumer config
    const consumer = await eventOS.subscribe(subject, `replay-seq-${crypto.randomUUID()}`, async (event, sequence) => {
      if (sequence >= startSequence) {
        await callback(event as Event<T>, sequence);
      }
    });

    // In a production environment, we would monitor the consumer and close it once 
    // we reach the current head of the stream.
  }

  /**
   * Replays events for a specific subject starting from a timestamp.
   */
  async replayFromTimestamp<T>(
    subject: string, 
    startTime: number, 
    callback: (event: Event<T>, sequence: number) => Promise<void> | void
  ) {
    // Similar to sequence replay, but using 'opt_start_time'
    // For this implementation, we filter by metadata.timestamp
    await this.replayFromSequence(subject, 0, async (event, sequence) => {
      if (event.metadata.timestamp >= startTime) {
        await callback(event as Event<T>, sequence);
      }
    });
  }
}

export const eventReplayEngine = new EventReplayEngine();
