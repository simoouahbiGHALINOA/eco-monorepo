import { MemoryNode } from '../types.js';

export interface SemanticCluster {
  id: string;
  centroid: number[]; // Average embedding of the cluster
  nodes: string[]; // IDs of nodes in this cluster
  label: string; // Human-readable concept name
}

export class SemanticClusterer {
  private readonly similarityThreshold = 0.75;

  /**
   * Groups related memories into conceptual clusters based on embedding similarity.
   * 
   * @param nodes List of memory nodes with embeddings in their properties
   * @returns A list of semantic clusters
   */
  cluster(nodes: MemoryNode[]): SemanticCluster[] {
    const clusters: SemanticCluster[] = [];
    const processed = new Set<string>();

    for (const node of nodes) {
      if (processed.has(node.id)) continue;

      const embedding = node.properties.embedding;
      if (!embedding) continue;

      // Find existing cluster that fits this node
      let foundCluster = clusters.find(cluster => 
        this.calculateCosineSimilarity(cluster.centroid, embedding) > this.similarityThreshold
      );

      if (foundCluster) {
        foundCluster.nodes.push(node.id);
        this.updateCentroid(foundCluster, embedding);
        processed.add(node.id);
      } else {
        // Create new cluster
        const newCluster: SemanticCluster = {
          id: `cluster_${node.id}`,
          centroid: [...embedding],
          nodes: [node.id],
          label: node.value.substring(0, 30) + '...',
        };
        clusters.push(newCluster);
        processed.add(node.id);
      }
    }

    return clusters;
  }

  private calculateCosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) return 0;
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  private updateCentroid(cluster: SemanticCluster, newEmbedding: number[]): void {
    const n = cluster.nodes.length;
    for (let i = 0; i < cluster.centroid.length; i++) {
      cluster.centroid[i] = (cluster.centroid[i] * (n - 1) + newEmbedding[i]) / n;
    }
  }

  /**
   * Retrieves the most relevant cluster for a given query embedding.
   */
  findNearestCluster(queryEmbedding: number[], clusters: SemanticCluster[]): SemanticCluster | undefined {
    let bestCluster: SemanticCluster | undefined;
    let maxSim = -1;

    for (const cluster of clusters) {
      const sim = this.calculateCosineSimilarity(queryEmbedding, cluster.centroid);
      if (sim > maxSim) {
        maxSim = sim;
        bestCluster = cluster;
      }
    }

    return maxSim > this.similarityThreshold ? bestCluster : undefined;
  }
}

export const semanticClusterer = new SemanticClusterer();
