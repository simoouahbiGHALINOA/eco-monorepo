import { GraphEngine } from './graph/index.js';
import { SimpleVectorStore } from './vector/index.js';
import { VectorEmbeddingService } from './vector/embedding.js';
import { MemoryPacket, OrchestrationConfig } from './types.js';
import { Node, Edge } from './graph/types.js';

export class MemoryOrchestrator {
  private graphEngine: GraphEngine;
  private vectorStore: SimpleVectorStore;
  private embeddingService: VectorEmbeddingService;
  private config: OrchestrationConfig;

  constructor(config: OrchestrationConfig = {}) {
    this.config = config;
    this.graphEngine = new GraphEngine();
    this.vectorStore = new SimpleVectorStore();
    this.embeddingService = new VectorEmbeddingService(config.vectorSize || 1536);
  }

  async commit(content: string, metadata: any = {}): Promise<string> {
    const id = `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // 1. Vector Storage
    const vector = await this.embeddingService.embed(content);
    await this.vectorStore.upsert(id, vector, content, metadata);

    // 2. Graph Integration (Simulated Entity Extraction)
    const entities = this.extractEntities(content);
    
    // Create a central node for this memory
    const memoryNode: Node = {
      id,
      label: 'Memory',
      properties: { content, ...metadata },
      timestamp: Date.now()
    };
    this.graphEngine.addNode(memoryNode);

    // Link memory to extracted entities
    for (const entity of entities) {
      const entityNodeId = `ent_${entity.toLowerCase().replace(/\s+/g, '_')}`;
      
      // Ensure entity node exists
      if (!this.graphEngine.findNodes({ id: entityNodeId }).length) {
        this.graphEngine.addNode({
          id: entityNodeId,
          label: 'Entity',
          properties: { name: entity },
          timestamp: Date.now()
        });
      }

      // Create relation
      this.graphEngine.addEdge({
        id: `edge_${id}_${entityNodeId}`,
        sourceId: id,
        targetId: entityNodeId,
        relationType: 'MENTIONS',
        weight: 1.0,
        properties: {}
      });
    }

    return id;
  }

  async retrieve(query: string, contextLimit: number = this.config.defaultContextLimit || 5): Promise<MemoryPacket[]> {
    // 1. Vector Search
    const queryVector = await this.embeddingService.embed(query);
    const vectorResults = await this.vectorStore.query(queryVector, contextLimit * 2);

    const finalPackets: MemoryPacket[] = [];
    const seenIds = new Set<string>();

    for (const result of vectorResults) {
      const doc = result.document;
      if (seenIds.has(doc.id)) continue;

      // 2. Graph Traversal
      // Find related nodes via the graph engine
      const traversal = this.graphEngine.traverse(doc.id, undefined, 1);
      
      const packet: MemoryPacket = {
        content: doc.content,
        metadata: doc.metadata,
        score: result.score,
        source: 'hybrid',
        relatedNodes: traversal.nodes.filter(n => n.id !== doc.id)
      };

      finalPackets.push(packet);
      seenIds.add(doc.id);
    }

    return finalPackets
      .sort((a, b) => b.score - a.score)
      .slice(0, contextLimit);
  }

  private extractEntities(text: string): string[] {
    // Simple simulation of entity extraction: 
    // Extract capitalized words as potential entities
    const words = text.split(/\s+/);
    const entities = words.filter(word => 
      word.length > 2 && 
      /[A-Z]/.test(word.charAt(0)) && 
      !/^[0-9]/.test(word)
    );
    
    return Array.from(new Set(entities.map(e => e.replace(/[.,!?;:()]/g, ''))));
  }
}
