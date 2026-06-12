import { EntityId } from '../entities/types.js';

export interface GraphQuery {
  startNode?: EntityId;
  depth: number;
  filters: QueryFilter[];
  traversalStrategy: 'bfs' | 'dfs' | 'semantic';
}

export interface QueryFilter {
  property: string;
  operator: 'eq' | 'neq' | 'gt' | 'lt' | 'contains';
  value: any;
}

export interface SearchResult {
  nodes: EntityId[];
  edges: string[];
  path: EntityId[][];
  score: number;
}

export interface IGraphSearch {
  semanticSearch(query: string): Promise<SearchResult[]>;
  structuralSearch(query: GraphQuery): Promise<SearchResult>;
  findShortestPath(start: EntityId, end: EntityId): Promise<EntityId[]>;
}
