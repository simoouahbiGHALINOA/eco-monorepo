import { MemoryNode } from '../types.js';

export interface ImportanceFactors {
  accessFrequency: number;
  taskSuccessImpact: number;
  semanticNovelty: number;
}

export class ImportanceScorer {
  /**
   * Calculates the importance of a memory based on multiple cognitive factors.
   * 
   * @param node The memory node to score
   * @param factors The factors influencing the score
   * @returns A normalized importance score between 0 and 1
   */
  calculateScore(node: MemoryNode, factors: ImportanceFactors): number {
    const weights = {
      frequency: 0.3,
      impact: 0.5,
      novelty: 0.2,
    };

    // Normalize factors to 0-1 range
    const normFrequency = this.normalizeFrequency(factors.accessFrequency);
    const normImpact = Math.min(1, Math.max(0, factors.taskSuccessImpact));
    const normNovelty = Math.min(1, Math.max(0, factors.semanticNovelty));

    const score = (normFrequency * weights.frequency) + 
                  (normImpact * weights.impact) + 
                  (normNovelty * weights.novelty);

    return Math.min(1, Math.max(0, score));
  }

  private normalizeFrequency(frequency: number): number {
    // Logarithmic scaling for frequency to prevent high-access nodes from dominating
    // 1 access = 0, 10 accesses = ~0.5, 100 accesses = ~0.8
    return Math.min(1, Math.log10(frequency + 1) / 2);
  }

  /**
   * Updates a node's importance score based on a specific event (e.g., task completion).
   */
  updateNodeImportance(node: MemoryNode, eventImpact: number): MemoryNode {
    const currentScore = node.importanceScore;
    const learningRate = 0.1;
    
    // Moving average update to prevent erratic jumps
    const newScore = currentScore + learningRate * (eventImpact - currentScore);
    
    return {
      ...node,
      importanceScore: Math.min(1, Math.max(0, newScore)),
      lastAccessed: Date.now(),
    };
  }
}

export const importanceScorer = new ImportanceScorer();
