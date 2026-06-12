import { IVectorStore, SimilarityResult, Vector, VectorDocument } from './types.js';
import { SimpleVectorStore } from './simple-store.js';
import { RustVectorStore } from './rust-store.js';
import { QdrantVectorStore } from './qdrant-store.js';

export type VectorStoreType = 'simple' | 'rust' | 'qdrant';

export interface VectorStoreConfig {
  type: VectorStoreType;
  dimension?: number;
  qdrant?: {
    url: string;
    apiKey?: string;
    collectionName: string;
  };
}

export class VectorStoreFactory {
  static create(config: VectorStoreConfig): IVectorStore {
    switch (config.type) {
      case 'qdrant':
        if (!config.qdrant) throw new Error('Qdrant config is required for qdrant store');
        return new QdrantVectorStore(config.qdrant);
      case 'rust':
        return new RustVectorStore(config.dimension || 1536);
      case 'simple':
      default:
        return new SimpleVectorStore();
    }
  }
}
