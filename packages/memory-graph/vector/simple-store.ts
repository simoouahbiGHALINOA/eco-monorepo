import { Vector, VectorDocument, SimilarityResult, IVectorStore } from './types.js';

export class SimpleVectorStore implements IVectorStore {
  private store = new Map<string, VectorDocument>();

  async upsert(id: string, vector: Vector, content: any, metadata: Record<string, any> = {}): Promise<void> {
    this.store.set(id, {
      id,
      content,
      vector,
      metadata,
    });
  }

  async query(vector: Vector, topK: number): Promise<SimilarityResult[]> {
    const results: SimilarityResult[] = [];

    for (const doc of Array.from(this.store.values())) {
      const score = this.cosineSimilarity(vector, doc.vector);
      results.push({ document: doc, score });
    }

    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id);
  }

  private cosineSimilarity(v1: Vector, v2: Vector): number {
    if (v1.length !== v2.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < v1.length; i++) {
      dotProduct += v1[i] * v2[i];
      normA += v1[i] * v1[i];
      normB += v2[i] * v2[i];
    }

    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}
