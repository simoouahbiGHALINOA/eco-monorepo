export type EntityId = string;

export interface BaseEntity {
  id: EntityId;
  type: string;
  labels: string[];
  properties: Record<string, any>;
  semanticTags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SemanticEntity extends BaseEntity {
  uri: string;
  confidence: number;
  source: string;
}
