import { 
  SemanticIndexingService, 
  SearchResult, 
  SearchQuery, 
  IndexingRequest 
} from './types.js';
import { KnowledgeGraph } from '@eco/knowledge-graph';

export class DefaultSemanticIndexingService implements SemanticIndexingService {
  private kg: KnowledgeGraph;
  private index: Map<string, IndexingRequest> = new Map();

  constructor() {
    // In a real scenario, this would be injected or initialized via a singleton
    this.kg = new KnowledgeGraph();
  }

  async getVector(text: string): Promise<number[]> {
    // Mock vectorization: in production, use an embedding model (e.g., OpenAI, Cohere, or local Transformers)
    const vector = new Array(128).fill(0).map(() => Math.random());
    return vector;
  }

  async indexContent(request: IndexingRequest): Promise<void> {
    console.log(`Indexing content from ${request.source}: ${request.id}`);
    this.index.set(request.id, request);
    
    // Integrate with Knowledge Graph
    await this.kg.addEntity({
      id: request.id,
      type: 'document',
      properties: {
        content: request.content,
        url: request.url,
        source: request.source,
        ...request.metadata
      }
    });
  }

  async search(query: SearchQuery): Promise<SearchResult[]> {
    const { text, semanticWeight = 0.7, limit = 10 } = query;
    const queryVector = await this.getVector(text);

    // 1. Keyword Search (Simulated)
    const keywordResults: SearchResult[] = Array.from(this.index.values())
      .filter(item => item.content.toLowerCase().includes(text.toLowerCase()))
      .map(item => ({
        id: item.id,
        title: item.metadata.title || 'Untitled',
        content: item.content,
        score: 1.0,
        source: (item.source === 'web' ? 'external' : 'internal') as 'external' | 'internal',
        url: item.url,
        metadata: item.metadata
      }));

    // 2. Semantic Search (Simulated via Knowledge Graph & Vector similarity)
    const semanticResults: SearchResult[] = Array.from(this.index.values())
      .map(item => {
        const itemVector = new Array(128).fill(0).map(() => Math.random()); // Mock vector
        const similarity = this.cosineSimilarity(queryVector, itemVector);
        return {
          id: item.id,
          title: item.metadata.title || 'Untitled',
          content: item.content,
          score: similarity,
          source: (item.source === 'web' ? 'external' : 'internal') as 'external' | 'internal',
          url: item.url,
          metadata: item.metadata
        };
      })
      .sort((a, b) => b.score - a.score);

    // 3. Hybrid Ranking
    const hybridResults = this.combineResults(keywordResults, semanticResults, semanticWeight);

    return hybridResults.slice(0, limit);
  }

  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
    const magA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
    const magB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
    return dotProduct / (magA * magB);
  }

  private combineResults(keyword: SearchResult[], semantic: SearchResult[], weight: number): SearchResult[] {
    const combined = new Map<string, SearchResult>();

    keyword.forEach(res => {
      combined.set(res.id, { ...res, score: res.score * (1 - weight) });
    });

    semantic.forEach(res => {
      const existing = combined.get(res.id);
      const score = existing ? existing.score + (res.score * weight) : res.score * weight;
      combined.set(res.id, { ...res, score });
    });

    return Array.from(combined.values()).sort((a, b) => b.score - a.score);
  }
}
