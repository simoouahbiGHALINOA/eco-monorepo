import { Entity, Coordinates, EntityState, WorldSnapshot, ProximityResult } from './types.js';
import { SpatialUtils } from './spatial-utils.js';

export class WorldStateEngine {
  private entities: Map<string, Entity> = new Map();

  /**
   * Adds or updates an entity in the world state.
   */
  upsertEntity(entity: Entity): void {
    this.entities.set(entity.id, entity);
  }

  /**
   * Removes an entity from the world state.
   */
  removeEntity(id: string): void {
    this.entities.delete(id);
  }

  /**
   * Retrieves an entity by its ID.
   */
  getEntity(id: string): Entity | undefined {
    return this.entities.get(id);
  }

  /**
   * Updates the state of an entity.
   */
  updateEntityState(id: string, state: EntityState): void {
    const entity = this.entities.get(id);
    if (entity) {
      entity.state = state;
    }
  }

  /**
   * Updates the coordinates of an entity.
   */
  updateEntityCoordinates(id: string, coords: Coordinates): void {
    const entity = this.entities.get(id);
    if (entity) {
      entity.coordinates = coords;
    }
  }

  /**
   * Finds the nearest entities to a given point.
   * @param point The reference coordinates.
   * @param limit Maximum number of results to return.
   */
  findNearest(point: Coordinates, limit: number = 1): ProximityResult[] {
    const results: ProximityResult[] = [];

    for (const entity of Array.from(this.entities.values())) {
      const distance = SpatialUtils.calculateDistance(point, entity.coordinates);
      results.push({ entity, distance });
    }

    return results
      .sort((a, b) => a.distance - b.distance)
      .slice(0, limit);
  }

  /**
   * Finds the nearest entity that possesses a specific capability.
   * This is the primary integration point for the DecisionOrchestrator.
   */
  findNearestCapable(point: Coordinates, capability: string): ProximityResult | null {
    const capableEntities = Array.from(this.entities.values()).filter(e => 
      e.capabilities.includes(capability)
    );

    if (capableEntities.length === 0) return null;

    let closest: ProximityResult | null = null;

    for (const entity of capableEntities) {
      const distance = SpatialUtils.calculateDistance(point, entity.coordinates);
      if (!closest || distance < closest.distance) {
        closest = { entity, distance };
      }
    }

    return closest;
  }

  /**
   * Creates a snapshot of the current world state.
   */
  createSnapshot(): WorldSnapshot {
    return {
      timestamp: Date.now(),
      entities: Array.from(this.entities.values()).map(e => ({ ...e }))
    };
  }

  /**
   * Restores the world state from a snapshot.
   */
  restoreSnapshot(snapshot: WorldSnapshot): void {
    this.entities.clear();
    for (const entity of snapshot.entities) {
      this.entities.set(entity.id, { ...entity });
    }
  }

  /**
   * Returns all entities currently in the world.
   */
  getAllEntities(): Entity[] {
    return Array.from(this.entities.values());
  }
}
