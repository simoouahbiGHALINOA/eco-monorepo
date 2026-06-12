import { Vector, VectorDocument, SimilarityResult, IVectorStore } from './types.js';
import { RustVectorEngine, VectorSearchResult } from '../../rust-vector-engine/src/ts/index.js';

export class RustVectorStore implements IVectorStore {
  private rustEngine: RustVectorEngine;
  private documents = new Map<string, VectorDocument>();
  private isInitialized = false;

  constructor(dimension: number = 1536) {
    this.rustEngine = new RustVectorEngine(dimension);
  }

  private async ensureInitialized() {
    if (!this.isInitialized) {
      // In a production environment, we'd load the actual WASM binary.
      // For this bridge, we assume the WASM is provided or mocked 
      // since the binary is in target/wasm32-unknown-unknown/release/rust_vector_engine.wasm
      try {
        // This is a placeholder for the actual WASM loading logic:
        // const wasm = await initWasm(); 
        // await this.rustEngine.init(wasm);
        this.isInitialized = true;
      } catch (e) {
        console.error("Failed to initialize Rust Vector Engine, falling back to TS", e);
        this.isInitialized = false;
      }
    }
  }

  async upsert(id: string, vector: Vector, content: any, metadata: Record<string, any> = {}): Promise<void> {
    await this.ensureInitialized();
    
    this.documents.set(id, { id, content, vector, metadata });
    
    if (this.isInitialized) {
      const stringMetadata = Object.entries(metadata).reduce((acc, [k, v]) => {
        acc[k] = String(v);
        return acc;
      }, {} as Record<string, string>);
      
      this.rustEngine.addVector(id, vector, stringMetadata);
    }
  }

  async query(vector: Vector, topK: number): Promise<SimilarityResult[]> {
    await this.ensureInitialized();

    if (!this.isInitialized) {
      return this.fallbackQuery(vector, topK);
    }

    const rustResults: VectorSearchResult[] = this.rustEngine.search(vector, topK);
    
    return rustResults.map(res => {
      const doc = this.documents.get(res.id);
      if (!doc) throw new Error(`Document ${res.id} not found in map`);
      return { document: doc, score: res.score };
    });
  }

  private fallbackQuery(vector: Vector, topK: number): SimilarityResult[] {
    const results: SimilarityResult[] = [];
    for (const doc of Array.from(this.documents.values())) {
      const score = this.cosineSimilarity(vector, doc.vector);
      results.push({ document: doc, score });
    }
    return results.sort((a, b) => b.score - a.score).slice(0, topK);
  }

  async delete(id: string): Promise<void> {
    this.documents.delete(id);
    // Rust engine currently doesn't support individual deletion in this version, 
    // so we'd either clear and rebuild or implement a tombstone system.
  }

  private cosineSimilarity(v1: Vector, v2: Vector): number {
    if (v1.length !== v2.length) return 0;
    let dotProduct = 0, normA = 0, normB = 0;
    for (let i = 0; i < v1.length; i++) {
      dotProduct += v1[i] * v2[i];
      normA += v1[i] * v1[i];
      normB += v2[i] * v2[i];
    }
    return normA === 0 || normB === 0 ? 0 : dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}
