import { MemoryNode } from '../types.js';
import { SemanticCluster, semanticClusterer } from './semantic-cluster.js';
import { CompressedMemory } from './compression-engine.js';

export enum PrecisionLevel {
  LOW = 'low',       // High-level concepts/summaries are enough
  MEDIUM = 'medium', // Need a mix of concepts and some raw data
  HIGH = 'high'      // Need raw, detailed memories
}

export interface RetrievalResult {
  nodes: MemoryNode[];
  abstracts: CompressedMemory[];
  clusters: SemanticCluster[];
  precisionUsed: PrecisionLevel;
}

export class RetrievalOptimizer {
  /**
   * Optimizes memory retrieval based on the precision requirements of the task.
   * 
   * @param queryEmbedding The embedding of the current query
   * @param allNodes Map of all available memory nodes
   * @param clusters Current semantic clusters
   * @param precision The required precision level
   * @returns Optimized set of memories
   */
  optimizeRetrieval(
    queryEmbedding: number[],
    allNodes: Map<string, MemoryNode>,
    clusters: SemanticCluster[],
    precision: PrecisionLevel
  ): RetrievalResult {
    const result: RetrievalResult = {
      nodes: [],
      abstracts: [],
      clusters: [],
      precisionUsed: precision
    };

    const nearestCluster = semanticClusterer.findNearestCluster(queryEmbedding, clusters);

    if (!nearestCluster) {
      // Fallback: just find the most similar raw nodes if no cluster matches
      result.nodes = this.findTopRawNodes(queryEmbedding, allNodes, 5);
      return result;
    }

    switch (precision) {
      case PrecisionLevel.LOW:
        // Only fetch the compressed abstract if it exists for this cluster
        const abstract = this.findAbstractForCluster(nearestCluster, allNodes);
        if (abstract) {
          result.abstracts.push(abstract);
        } else {
          // If no abstract, provide the cluster label as a proxy
          result.clusters.push(nearestCluster);
        }
        break;

      case PrecisionLevel.MEDIUM:
        // Fetch the abstract AND a few representative raw nodes
        const medAbstract = this.findAbstractForCluster(nearestCluster, allNodes);
        if (medAbstract) result.abstracts.push(medAbstract);
        
        result.nodes = this.getRepresentativeNodes(nearestCluster, allNodes, 3);
        break;

      case PrecisionLevel.HIGH:
        // Fetch all nodes in the cluster for maximum detail
        result.nodes = this.getRepresentativeNodes(nearestCluster, allNodes, nearestCluster.nodes.length);
        result.clusters.push(nearestCluster);
        break;
    }

    return result;
  }

  private findAbstractForCluster(cluster: SemanticCluster, allNodes: Map<string, MemoryNode>): CompressedMemory | undefined {
    // Search for a node of type 'concept' that references this cluster
    for (const node of Array.from(allNodes.values())) {
      if (node.type === 'concept' && (node as CompressedMemory).properties.clusterId === cluster.id) {
        return node as CompressedMemory;
      }
    }
    return undefined;
  }

  private getRepresentativeNodes(cluster: SemanticCluster, allNodes: Map<string, MemoryNode>, limit: number): MemoryNode[] {
    return cluster.nodes
      .map(id => allNodes.get(id))
      .filter((node): node is MemoryNode => !!node)
      .sort((a, b) => b.importanceScore - a.importanceScore)
      .slice(0, limit);
  }

  private findTopRawNodes(queryEmbedding: number[], allNodes: Map<string, MemoryNode>, limit: number): MemoryNode[] {
    // Simple similarity search across all nodes
    const scored = Array.from(allNodes.values())
      .map(node => ({
        node,
        sim: this.calculateCosineSimilarity(queryEmbedding, node.properties.embedding || [])
      }))
      .filter(item => item.sim > 0.7)
      .sort((a, b) => b.sim - a.sim);

    return scored.slice(0, limit).map(item => item.node);
  }

  private calculateCosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length === 0 || vecB.length === 0 || vecA.length !== vecB.length) return 0;
    let dotProduct = 0, normA = 0, normB = 0;
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}

export const retrievalOptimizer = new RetrievalOptimizer();
