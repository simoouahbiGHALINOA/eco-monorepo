import { EntityId } from '../entities/types.js';

export type RelationshipType = string;

export interface Relationship {
  id: string;
  source: EntityId;
  target: EntityId;
  type: RelationshipType;
  weight: number;
  direction: 'directed' | 'undirected' | 'bidirectional';
  properties: Record<string, any>;
  timestamp: Date;
}

export interface TypedRelationship extends Relationship {
  ontologyRef: string;
}
