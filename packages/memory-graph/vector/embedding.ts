import { Vector } from './types.js';

export class VectorEmbeddingService {
  private readonly vectorSize: number;

  constructor(vectorSize: number = 1536) {
    this.vectorSize = vectorSize;
  }

  async embed(text: string): Promise<Vector> {
    // Deterministic pseudo-random vector based on text content
    const vector = new Array(this.vectorSize);
    let hash = 0;

    for (let i = 0; i < text.length; i++) {
      hash = ((hash << 5) - hash) + text.charCodeAt(i);
      hash |= 0; // Convert to 32bit integer
    }

    for (let i = 0; i < this.vectorSize; i++) {
      // Use a simple LCG-like approach to generate values based on the hash
      hash = (hash * 1664525 + 1013904223) % 4294967296;
      vector[i] = (hash / 4294967296) * 2 - 1; // Scale to [-1, 1]
    }

    return vector;
  }
}
