export interface Node {
  id: string;
  label: string;
  properties: Record<string, any>;
  timestamp: number;
}

export interface Edge {
  id: string;
  sourceId: string;
  targetId: string;
  relationType: string;
  weight: number;
  properties: Record<string, any>;
}

export interface GraphQuery {
  label?: string;
  properties?: Record<string, any>;
  relationType?: string;
  minWeight?: number;
  maxDepth?: number;
}

export interface TraversalResult {
  nodes: Node[];
  edges: Edge[];
  path: string[];
}
