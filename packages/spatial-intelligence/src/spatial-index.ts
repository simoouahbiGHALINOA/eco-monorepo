import { Coordinates, SpatialEntity, SpatialQuery } from './types.js';

export class SpatialIndex {
  private entities: Map<string, SpatialEntity> = new Map();
  private grid: Map<string, Set<string>> = new Map();
  private cellSize: number = 100;

  public updateEntity(entity: SpatialEntity): void {
    this.removeEntity(entity.id);
    this.entities.set(entity.id, entity);
    
    const cellKey = this.getCellKey(entity.position);
    if (!this.grid.has(cellKey)) {
      this.grid.set(cellKey, new Set());
    }
    this.grid.get(cellKey)!.add(entity.id);
  }

  public removeEntity(id: string): void {
    const entity = this.entities.get(id);
    if (entity) {
      const cellKey = this.getCellKey(entity.position);
      this.grid.get(cellKey)?.delete(id);
      this.entities.delete(id);
    }
  }

  public query(query: SpatialQuery): SpatialEntity[] {
    const results: SpatialEntity[] = [];
    const { center, radius } = query;
    
    const minX = Math.floor((center.x - radius) / this.cellSize);
    const maxX = Math.floor((center.x + radius) / this.cellSize);
    const minY = Math.floor((center.y - radius) / this.cellSize);
    const maxY = Math.floor((center.y + radius) / this.cellSize);

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        const cellKey = `${x},${y}`;
        const cellEntities = this.grid.get(cellKey);
        if (cellEntities) {
          for (const id of cellEntities) {
            const entity = this.entities.get(id);
            if (entity && this.calculateDistance(center, entity.position) <= radius) {
              if (!query.filter || query.filter(entity)) {
                results.push(entity);
              }
            }
          }
        }
      }
    }
    return results;
  }

  private getCellKey(pos: Coordinates): string {
    return `${Math.floor(pos.x / this.cellSize)},${Math.floor(pos.y / this.cellSize)}`;
  }

  private calculateDistance(p1: Coordinates, p2: Coordinates): number {
    return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
  }
}
