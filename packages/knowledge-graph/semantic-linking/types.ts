import { EntityId } from '../entities/types.js';

export interface SemanticLink {
  sourceId: EntityId;
  targetId: EntityId;
  similarity: number;
  method: 'embedding' | 'rule-based' | 'llm';
  context: string;
}

export interface ISemanticLinker {
  linkEntities(entityA: EntityId, entityB: EntityId): Promise<SemanticLink>;
  discoverLinks(entityId: EntityId, threshold: number): Promise<SemanticLink[]>;
  resolveCoreference(mentions: string[]): Promise<EntityId>;
}
