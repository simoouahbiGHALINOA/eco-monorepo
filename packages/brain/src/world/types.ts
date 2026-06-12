export type EntityState = 'active' | 'idle' | 'evolving' | 'dormant';

export interface Coordinates {
  x: number;
  y: number;
  z: number;
}

export interface Entity {
  id: string;
  type: 'Agent' | 'Service' | 'User';
  state: EntityState;
  capabilities: string[];
  coordinates: Coordinates;
  metadata: Record<string, any>;
}

export interface WorldSnapshot {
  timestamp: number;
  entities: Entity[];
}

export interface ProximityResult {
  entity: Entity;
  distance: number;
}
