import { BenchmarkMetric } from '../types';

export interface EvaluationResult {
  score: number;
  critique: string;
  hallucinations: string[];
  suggestedImprovements: string[];
}

export class SelfEvaluationEngine {
  /**
   * Analyzes a sequence of reasoning steps to determine if the path was efficient and logical.
   */
  evaluateReasoningPath(path: any[], outcome: boolean): EvaluationResult {
    const pathLength = path.length;
    const efficiencyScore = outcome ? Math.max(0, 1 - pathLength / 20) : 0;
    
    let critique = outcome 
      ? "Reasoning path successfully led to the desired outcome." 
      : "Reasoning path failed to reach the goal.";

    if (pathLength > 10) {
      critique += " The path appears overly verbose or circular.";
    }

    return {
      score: efficiencyScore,
      critique,
      hallucinations: [],
      suggestedImprovements: pathLength > 10 ? ["Simplify reasoning steps", "Prune redundant nodes"] : []
    };
  }

  /**
   * Compares AI output against the Data Fabric's normalized resources to detect hallucinations.
   */
  detectHallucinations(content: string, sourceData: any[]): string[] {
    const hallucinations: string[] = [];
    
    // Simple heuristic: check if key entities/facts in content exist in sourceData
    // In a real implementation, this would use semantic similarity or knowledge graph validation
    const contentWords = content.toLowerCase().split(/\s+/);
    const sourceText = JSON.stringify(sourceData).toLowerCase();

    // This is a simplified mock of hallucination detection
    // We look for "strong" claims or specific identifiers that aren't in the source
    const potentialClaims = content.match(/(\b[A-Z][a-z]+ (?:is|was|has) \b[A-Z][a-z]+\b)/g) || [];
    
    for (const claim of potentialClaims) {
      if (!sourceText.includes(claim.toLowerCase())) {
        hallucinations.push(`Potential hallucination detected: "${claim}" not found in source data.`);
      }
    }

    return hallucinations;
  }

  /**
   * Produces a critique of the current reasoning strategy based on recent performance.
   */
  generateFeedback(metrics: BenchmarkMetric[]): string {
    if (metrics.length === 0) return "Insufficient data to generate feedback.";

    const successRate = metrics
      .filter(m => m.name === 'success')
      .reduce((acc, m) => acc + m.value, 0) / 
      (metrics.filter(m => m.name === 'success').length || 1);

    if (successRate < 0.5) {
      return "Current strategy is failing frequently. Suggest switching to a more rigorous verification-heavy approach.";
    } else if (successRate < 0.8) {
      return "Strategy is moderately effective but inconsistent. Focus on edge-case handling.";
    } else {
      return "Strategy is performing well. Consider optimizing for latency/token usage.";
    }
  }
}
