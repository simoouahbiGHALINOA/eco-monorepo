export interface Coordinates {
  x: number;
  y: number;
  z?: number;
}

export interface SpatialEntity {
  id: string;
  type: string;
  position: Coordinates;
  radius?: number;
  metadata?: Record<string, any>;
}

export interface SpatialQuery {
  center: Coordinates;
  radius: number;
  filter?: (entity: SpatialEntity) => boolean;
}

export interface PathNode {
  id: string;
  position: Coordinates;
  connections: string[];
}

export interface Route {
  nodes: string[];
  totalDistance: number;
  estimatedTime: number;
}

export interface HeatmapCell {
  x: number;
  y: number;
  intensity: number;
  activityType?: string;
}
