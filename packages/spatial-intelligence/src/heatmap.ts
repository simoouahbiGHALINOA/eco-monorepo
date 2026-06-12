import { HeatmapCell, Coordinates } from './types.js';

export class HeatmapEngine {
  private grid: Map<string, number> = new Map();
  private cellSize: number = 10;

  public recordActivity(pos: Coordinates, intensity: number = 1): void {
    const cellKey = this.getCellKey(pos);
    const current = this.grid.get(cellKey) || 0;
    this.grid.set(cellKey, current + intensity);
  }

  public decay(): void {
    for (const [key, value] of Array.from(this.grid.entries())) {
      if (value <= 0.1) {
        this.grid.delete(key);
      } else {
        this.grid.set(key, value * 0.95);
      }
    }
  }

  public getHeatmap(): HeatmapCell[] {
    const cells: HeatmapCell[] = [];
    for (const [key, intensity] of Array.from(this.grid.entries())) {
      const [x, y] = key.split(',').map(Number);
      cells.push({
        x: x * this.cellSize,
        y: y * this.cellSize,
        intensity
      });
    }
    return cells;
  }

  private getCellKey(pos: Coordinates): string {
    return `${Math.floor(pos.x / this.cellSize)},${Math.floor(pos.y / this.cellSize)}`;
  }
}
