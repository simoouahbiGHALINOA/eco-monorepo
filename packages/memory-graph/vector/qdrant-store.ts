import { QdrantClient } from '@qdrant/js-client-rest';
import { Vector, VectorDocument, SimilarityResult, IVectorStore } from './types.js';

export class QdrantVectorStore implements IVectorStore {
  private client: QdrantClient;
  private collectionName: string;

  constructor(config: { url: string, apiKey?: string, collectionName: string }) {
    this.client = new QdrantClient({ url: config.url, apiKey: config.apiKey });
    this.collectionName = config.collectionName;
  }

  async init() {
    const collections = await this.client.getCollections();
    const exists = collections.collections.some(c => c.name === this.collectionName);

    if (!exists) {
      await this.client.createCollection(this.collectionName, {
        vectors: {
          size: 1536, 
          distance: 'Cosine',
        },
      });
    }
  }

  async upsert(id: string, vector: Vector, content: any, metadata: Record<string, any> = {}): Promise<void> {
    // Qdrant IDs must be UUID or unsigned 64-bit ints.
    // Since we often use custom IDs, we should store the original ID in payload and use a hash/uuid as point ID.
    // For this implementation, we assume 'id' is already a compatible UUID or we use a simple mapping.
    
    await this.client.upsert(this.collectionName, {
      wait: true,
      points: [{
        id: id, 
        vector: vector,
        payload: {
          originalId: id,
          content,
          ...metadata,
        },
      }],
    });
  }

  async query(vector: Vector, topK: number, tenantId?: string): Promise<SimilarityResult[]> {
    const searchRequest: any = {
      vector: vector,
      limit: topK,
      with_payload: true,
    };

    if (tenantId) {
      searchRequest.filter = {
        must: [
          {
            key: 'tenantId',
            match: { value: tenantId },
          },
        ],
      };
    }

    const results = await this.client.search(this.collectionName, searchRequest);

    return results.map(res => ({
      document: {
        id: (res.payload?.originalId || res.id) as string,
        vector: res.vector as Vector,
        content: res.payload?.content,
        metadata: res.payload as Record<string, any>,
      },
      score: res.score,
    }));
  }

  async delete(id: string): Promise<void> {
    await this.client.delete(this.collectionName, {
      points: [id],
    });
  }
}
