import { Coordinates, PathNode, Route } from './types.js';

export class PathfindingEngine {
  private nodes: Map<string, PathNode> = new Map();

  public addNode(node: PathNode): void {
    this.nodes.set(node.id, node);
  }

  public removeNode(id: string): void {
    this.nodes.delete(id);
  }

  public findRoute(startId: string, endId: string): Route | null {
    const startNode = this.nodes.get(startId);
    const endNode = this.nodes.get(endId);
    if (!startNode || !endNode) return null;

    const distances: Record<string, number> = {};
    const previous: Record<string, string | null> = {};
    const queue: Set<string> = new Set();

    this.nodes.forEach((_, id) => {
      distances[id] = id === startId ? 0 : Infinity;
      previous[id] = null;
      queue.add(id);
    });

    while (queue.size > 0) {
      let currentId: string | undefined;
      let minDistance = Infinity;

      for (const id of queue) {
        if (distances[id] < minDistance) {
          minDistance = distances[id];
          currentId = id;
        }
      }

      if (currentId === undefined || currentId === endId) break;

      queue.delete(currentId!);
      const currentNode = this.nodes.get(currentId!)!;

      for (const neighborId of currentNode.connections) {
        const neighborNode = this.nodes.get(neighborId);
        if (!neighborNode) continue;

        const alt = distances[currentId!] + this.calculateDistance(currentNode.position, neighborNode.position);
        if (alt < distances[neighborId]) {
          distances[neighborId] = alt;
          previous[neighborId] = currentId;
        }
      }
    }

    const path: string[] = [];
    let curr: string | null = endId;
    while (curr) {
      path.unshift(curr);
      curr = previous[curr];
    }

    if (path[0] !== startId) return null;

    return {
      nodes: path,
      totalDistance: distances[endId],
      estimatedTime: distances[endId] / 1.0, // Assume constant speed for now
    };
  }

  private calculateDistance(p1: Coordinates, p2: Coordinates): number {
    return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
  }
}
