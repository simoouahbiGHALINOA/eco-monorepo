export interface SearchResult {
  id: string;
  score: number;
  content: any;
}

export interface SearchProvider {
  search(query: string, options?: any): Promise<SearchResult[]>;
  index(id: string, document: any): Promise<void>;
  delete(id: string): Promise<void>;
}

export class SearchService {
  constructor(private provider: SearchProvider) {}

  async query(text: string): Promise<SearchResult[]> {
    return this.provider.search(text);
  }

  async indexDocument(id: string, doc: any): Promise<void> {
    return this.provider.index(id, doc);
  }
}