import { TwinState } from '@eco/digital-twin';
import { SpatialIndex } from './spatial-index.js';
import { PathfindingEngine } from './pathfinding.js';
import { HeatmapEngine } from './heatmap.js';
import { SpatialEntity, Coordinates } from './types.js';

export class SpatialIntelligenceLayer {
  public index: SpatialIndex;
  public pathfinder: PathfindingEngine;
  public heatmap: HeatmapEngine;

  constructor() {
    this.index = new SpatialIndex();
    this.pathfinder = new PathfindingEngine();
    this.heatmap = new HeatmapEngine();
  }

  public syncTwinState(twin: TwinState) {
    const pos = twin.state.position as Coordinates;
    if (!pos) return;

    const entity: SpatialEntity = {
      id: twin.id,
      type: twin.entityType,
      position: pos,
      metadata: twin.state
    };

    this.index.updateEntity(entity);
    this.heatmap.recordActivity(pos);
  }

  public getEntitiesInRadius(center: Coordinates, radius: number) {
    return this.index.query({ center, radius });
  }

  public findPath(startId: string, endId: string) {
    return this.pathfinder.findRoute(startId, endId);
  }

  public getActiveHeatmap() {
    return this.heatmap.getHeatmap();
  }
}
