import { ActorCapabilities } from './types.js';

export interface ReputationScore {
  successRate: number;
  qualityScore: number;
  totalTasks: number;
  lastUpdated: number;
}

export class ReputationSystem {
  private scores: Map<string, Map<string, ReputationScore>> = new Map();
  private readonly DECAY_RATE = 0.95; // Reputation decays by 5% per period
  private readonly DECAY_INTERVAL = 86400000; // 24 hours in ms

  /**
   * Updates the reputation of an agent for a specific skill.
   */
  public updateReputation(
    agentId: string, 
    skill: string, 
    success: boolean, 
    quality: number = 1.0
  ): void {
    if (!this.scores.has(agentId)) {
      this.scores.set(agentId, new Map());
    }

    const agentSkills = this.scores.get(agentId)!;
    const current = agentSkills.get(skill) || {
      successRate: 0,
      qualityScore: 0,
      totalTasks: 0,
      lastUpdated: Date.now(),
    };

    const newTotal = current.totalTasks + 1;
    const newSuccessRate = success 
      ? (current.successRate * current.totalTasks + 1) / newTotal 
      : (current.successRate * current.totalTasks) / newTotal;
    
    const newQualityScore = (current.qualityScore * current.totalTasks + quality) / newTotal;

    agentSkills.set(skill, {
      successRate: newSuccessRate,
      qualityScore: newQualityScore,
      totalTasks: newTotal,
      lastUpdated: Date.now(),
    });
  }

  /**
   * Applies decay to reputation scores to ensure agents stay current.
   */
  public applyDecay(): void {
    const now = Date.now();
    for (const [agentId, skills] of Array.from(this.scores.entries())) {
      for (const [skill, score] of Array.from(skills.entries())) {
        const elapsed = now - score.lastUpdated;
        const periods = Math.floor(elapsed / this.DECAY_INTERVAL);
        
        if (periods > 0) {
          const decayFactor = Math.pow(this.DECAY_RATE, periods);
          skills.set(skill, {
            ...score,
            successRate: score.successRate * decayFactor,
            qualityScore: score.qualityScore * decayFactor,
            lastUpdated: now,
          });
        }
      }
    }
  }

  /**
   * Queries the most reputable agent for a specific skill.
   */
  public getMostReputableAgent(skill: string, agents: string[]): string | null {
    let bestAgent: string | null = null;
    let highestScore = -1;

    for (const agentId of agents) {
      const agentSkills = this.scores.get(agentId);
      const score = agentSkills?.get(skill);

      if (score) {
        // Combined score: success rate weighted by quality
        const combinedScore = score.successRate * score.qualityScore;
        if (combinedScore > highestScore) {
          highestScore = combinedScore;
          bestAgent = agentId;
        }
      }
    }

    return bestAgent;
  }

  public getScore(agentId: string, skill: string): ReputationScore | undefined {
    return this.scores.get(agentId)?.get(skill);
  }
}
