import { MemoryNode, MemoryEdge } from '../types.js';
import { SemanticCluster, semanticClusterer } from './semantic-cluster.js';
import { ImportanceScorer } from './importance-scorer.js';

export interface CompressionConfig {
  clusterSizeThreshold: number; // Max nodes before compression
  densityThreshold: number; // Similarity average before compression
  summaryModel: string; // Model used for summarization
}

export interface CompressedMemory extends MemoryNode {
  type: 'concept';
  originalNodeIds: string[];
  compressionLevel: number;
  summary: string;
}

export class CompressionEngine {
  constructor(private config: CompressionConfig = {
    clusterSizeThreshold: 10,
    densityThreshold: 0.85,
    summaryModel: 'gpt-4-turbo'
  }) {}

  /**
   * Analyzes clusters and compresses those that exceed thresholds.
   * @param clusters Current semantic clusters
   * @param allNodes Map of all memory nodes for lookup
   * @returns A list of new compressed memories and a list of nodes to be archived/removed
   */
  async compressClusters(clusters: SemanticCluster[], allNodes: Map<string, MemoryNode>): Promise<{
    compressed: CompressedMemory[],
    archived: string[]
  }> {
    const compressed: CompressedMemory[] = [];
    const archived: string[] = [];

    for (const cluster of clusters) {
      if (cluster.nodes.length >= this.config.clusterSizeThreshold) {
        const summary = await this.summarizeCluster(cluster, allNodes);
        
        const compressedNode: CompressedMemory = {
          id: `concept_${cluster.id}_${Date.now()}`,
          type: 'concept',
          value: summary,
          properties: {
            embedding: cluster.centroid,
            compressionTimestamp: Date.now(),
            clusterId: cluster.id
          },
          importanceScore: this.calculateAggregateImportance(cluster, allNodes),
          lastAccessed: Date.now(),
          decayRate: 0.01, // Concepts decay slower than raw memories
          originalNodeIds: cluster.nodes,
          compressionLevel: 1,
          summary: summary
        };

        compressed.push(compressedNode);
        archived.push(...cluster.nodes);
      }
    }

    return { compressed, archived };
  }

  private async summarizeCluster(cluster: SemanticCluster, allNodes: Map<string, MemoryNode>): Promise<string> {
    const contents = cluster.nodes
      .map(id => allNodes.get(id)?.value)
      .filter(Boolean)
      .join('; ');

    // In a real implementation, this would call an LLM
    // For now, we simulate a conceptual summary
    return `Conceptual summary of ${cluster.label}: ${contents.substring(0, 200)}... [Compressed]`;
  }

  private calculateAggregateImportance(cluster: SemanticCluster, allNodes: Map<string, MemoryNode>): number {
    const scores = cluster.nodes
      .map(id => allNodes.get(id)?.importanceScore || 0);
    
    if (scores.length === 0) return 0;
    return scores.reduce((a, b) => a + b, 0) / scores.length;
  }
}

export const compressionEngine = new CompressionEngine();
