import { EntityState, EntityMetadata } from './types.js';

export class LifecycleManager {
  private entities: Map<string, EntityMetadata> = new Map();

  // Formal state transition matrix
  private readonly transitions: Record<EntityState, Set<EntityState>> = {
    'PENDING': new Set<EntityState>(['SCHEDULED', 'FAILED', 'KILLED']),
    'SCHEDULED': new Set<EntityState>(['RUNNING', 'SUSPENDED', 'FAILED', 'KILLED']),
    'RUNNING': new Set<EntityState>(['SUSPENDED', 'COMPLETED', 'FAILED', 'KILLED']),
    'SUSPENDED': new Set<EntityState>(['SCHEDULED', 'RUNNING', 'FAILED', 'KILLED']),
    'COMPLETED': new Set<EntityState>(['IDLE', 'KILLED']),
    'FAILED': new Set<EntityState>(['PENDING', 'IDLE', 'KILLED']),
    'IDLE': new Set<EntityState>(['PENDING', 'KILLED']),
    'KILLED': new Set<EntityState>(), // Terminal state
    'ERROR': new Set<EntityState>(['PENDING', 'IDLE', 'KILLED']),
  };

  public registerEntity(id: string, metadata: Partial<EntityMetadata>) {
    this.entities.set(id, {
      id,
      state: 'PENDING',
      priority: metadata.priority || 'MEDIUM',
      resources: metadata.resources || {},
      ...metadata
    });
  }

  public transition(id: string, newState: EntityState): boolean {
    const entity = this.entities.get(id);
    if (!entity) return false;

    const currentState = entity.state;
    const allowedTransitions = this.transitions[currentState];

    if (!allowedTransitions || !allowedTransitions.has(newState)) {
      console.warn(`Invalid state transition: ${currentState} -> ${newState} for entity ${id}`);
      return false;
    }
    
    entity.state = newState;
    return true;
  }

  public getState(id: string): EntityState | undefined {
    return this.entities.get(id)?.state;
  }

  public getEntity(id: string): EntityMetadata | undefined {
    return this.entities.get(id);
  }
}