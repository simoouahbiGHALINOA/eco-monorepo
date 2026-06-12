export type Vector = number[];

export interface VectorDocument {
  id: string;
  content: any;
  vector: Vector;
  metadata: Record<string, any>;
}

export interface SimilarityResult {
  document: VectorDocument;
  score: number;
}

export interface IVectorStore {
  upsert(id: string, vector: Vector, document: any, metadata?: Record<string, any>): Promise<void>;
  query(vector: Vector, topK: number): Promise<SimilarityResult[]>;
  delete(id: string): Promise<void>;
}
