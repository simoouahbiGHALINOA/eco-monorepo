export interface VectorSearchResult {
  id: string;
  score: number;
}

export class RustVectorEngine {
  private engine: any;

  constructor(dimension: number) {
    // In a real WASM environment, we would import the WASM module.
    // For the sake of the bridge implementation in this monorepo, 
    // we will define the interface and the loading logic.
    this.engine = null; 
  }

  async init(wasmModule: any) {
    this.engine = new wasmModule.VectorEngine(1536); // Default OpenAI dimension
  }

  addVector(id: string, vector: number[], metadata: Record<string, string>): void {
    if (!this.engine) throw new Error("Engine not initialized");
    this.engine.add_vector(id, vector, JSON.stringify(metadata));
  }

  search(queryVector: number[], topK: number = 5): VectorSearchResult[] {
    if (!this.engine) throw new Error("Engine not initialized");
    return this.engine.search(queryVector, topK);
  }

  clear(): void {
    if (!this.engine) throw new Error("Engine not initialized");
    this.engine.clear();
  }

  count(): number {
    if (!this.engine) throw new Error("Engine not initialized");
    return this.engine.count();
  }
}
