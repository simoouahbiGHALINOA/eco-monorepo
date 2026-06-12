export interface SearchResult {
  id: string;
  title: string;
  content: string;
  score: number;
  source: 'internal' | 'external';
  url?: string;
  metadata: Record<string, any>;
  vector?: number[];
}

export interface SearchQuery {
  text: string;
  filters?: Record<string, any>;
  limit?: number;
  offset?: number;
  semanticWeight?: number; // 0 to 1, where 1 is fully semantic
}

export interface IndexingRequest {
  id: string;
  content: string;
  url?: string;
  metadata: Record<string, any>;
  source: 'web' | 'ecosystem' | 'user';
}

export interface SemanticIndexingService {
  indexContent(request: IndexingRequest): Promise<void>;
  search(query: SearchQuery): Promise<SearchResult[]>;
  getVector(text: string): Promise<number[]>;
}
