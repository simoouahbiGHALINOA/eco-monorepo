import { Coordinates } from './types.js';

export class SpatialUtils {
  /**
   * Calculates the Euclidean distance between two points in 3D space.
   */
  static calculateDistance(p1: Coordinates, p2: Coordinates): number {
    return Math.sqrt(
      Math.pow(p2.x - p1.x, 2) +
      Math.pow(p2.y - p1.y, 2) +
      Math.pow(p2.z - p1.z, 2)
    );
  }

  /**
   * Calculates the distance between a point and an entity's coordinates.
   */
  static distanceToEntity(point: Coordinates, entityCoords: Coordinates): number {
    return this.calculateDistance(point, entityCoords);
  }
}
