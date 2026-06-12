import { MemoryNode } from '../types.js';

export interface DecayConfig {
  halfLifeMs: number; // Time it takes for importance to decay by half
  minImportanceThreshold: number; // Score below which memory is considered "forgotten"
}

export class MemoryDecay {
  private readonly config: DecayConfig;

  constructor(config: DecayConfig = {
    halfLifeMs: 86400000 * 7, // Default 1 week
    minImportanceThreshold: 0.1,
  }) {
    this.config = config;
  }

  /**
   * Calculates the decayed importance score based on the time elapsed since last access.
   * Formula: I_now = I_initial * e^(-lambda * t)
   * where lambda = ln(2) / halfLife
   */
  calculateDecay(node: MemoryNode): number {
    const now = Date.now();
    const timeElapsed = now - node.lastAccessed;
    
    // If the node has a specific decayRate defined, use it, otherwise use global half-life
    const lambda = node.decayRate || (Math.LN2 / this.config.halfLifeMs);
    
    return node.importanceScore * Math.exp(-lambda * timeElapsed);
  }

  /**
   * Determines if a memory should be archived or deleted based on its decayed score.
   */
  shouldForget(node: MemoryNode): boolean {
    return this.calculateDecay(node) < this.config.minImportanceThreshold;
  }

  /**
   * Reinforces a memory, increasing its importance and resetting the access timer.
   */
  reinforce(node: MemoryNode, boost: number = 0.1): MemoryNode {
    return {
      ...node,
      importanceScore: Math.min(1.0, node.importanceScore + boost),
      lastAccessed: Date.now(),
    };
  }
}

export const memoryDecay = new MemoryDecay();
