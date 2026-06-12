import { Event } from './types.js';

/**
 * Global Sync Layer
 * Ensures events are processed in the correct order across different services.
 */
export class GlobalSyncLayer {
  private sequenceMap: Map<string, number> = new Map();

  /**
   * Validates if an event is the next expected event in the sequence for a given entity.
   * Uses sequence numbers to ensure strict ordering.
   */
  validateSequence(entityId: string, eventSequence: number): boolean {
    const lastSequence = this.sequenceMap.get(entityId) || 0;
    
    if (eventSequence === lastSequence + 1) {
      this.sequenceMap.set(entityId, eventSequence);
      return true;
    }
    
    return false;
  }

  /**
   * Updates the sequence map for an entity.
   */
  updateSequence(entityId: string, sequence: number) {
    this.sequenceMap.set(entityId, sequence);
  }

  /**
   * Gets the current sequence for an entity.
   */
  getCurrentSequence(entityId: string): number {
    return this.sequenceMap.get(entityId) || 0;
  }

  /**
   * Vector Clock implementation for distributed causality tracking.
   */
  generateVectorClock(nodeId: string, currentClock: Record<string, number>): Record<string, number> {
    const newClock = { ...currentClock };
    newClock[nodeId] = (newClock[nodeId] || 0) + 1;
    return newClock;
  }

  compareClocks(clockA: Record<string, number>, clockB: Record<string, number>): 'before' | 'after' | 'concurrent' | 'equal' {
    let aGreater = false;
    let bGreater = false;

    const allKeys = new Set([...Object.keys(clockA), ...Object.keys(clockB)]);

    for (const key of Array.from(allKeys)) {
      const valA = clockA[key] || 0;
      const valB = clockB[key] || 0;
      if (valA > valB) aGreater = true;
      if (valB > valA) bGreater = true;
    }

    if (aGreater && bGreater) return 'concurrent';
    if (aGreater) return 'after';
    if (bGreater) return 'before';
    return 'equal';
  }
}

export const globalSyncLayer = new GlobalSyncLayer();
