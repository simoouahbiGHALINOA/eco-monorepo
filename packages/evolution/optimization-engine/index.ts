import { BenchmarkMetric } from '../types';
import { SelfEvaluationEngine, EvaluationResult } from '../self-evaluation';

export interface Strategy {
  id: string;
  name: string;
  parameters: Record<string, any>;
  reasoningPath: string[];
}

export interface OptimizationSuggestion {
  parameter: string;
  oldValue: any;
  newValue: any;
  reason: string;
}

export class OptimizationEngine {
  private activeStrategies: Map<string, Strategy> = new Map();

  /**
   * Suggests improvements to the reasoning path based on feedback from the SelfEvaluationEngine.
   */
  optimizeStrategy(currentStrategy: Strategy, feedback: EvaluationResult): Strategy {
    const optimizedStrategy = { ...currentStrategy, parameters: { ...currentStrategy.parameters } };
    
    if (feedback.score < 0.6) {
      // Increase search depth or verification steps if score is low
      optimizedStrategy.parameters.searchDepth = (optimizedStrategy.parameters.searchDepth || 3) + 1;
      optimizedStrategy.parameters.verificationLevel = 'high';
    }

    if (feedback.suggestedImprovements.includes("Simplify reasoning steps")) {
      optimizedStrategy.parameters.pruningThreshold = (optimizedStrategy.parameters.pruningThreshold || 0.5) + 0.1;
    }

    return optimizedStrategy;
  }

  /**
   * Adjusts internal weights based on benchmark metrics.
   */
  tuneParameters(metrics: BenchmarkMetric[]): Record<string, any> {
    const successMetrics = metrics.filter(m => m.name === 'success');
    if (successMetrics.length === 0) return {};

    const successRate = successMetrics.reduce((acc, m) => acc + m.value, 0) / successMetrics.length;
    
    const adjustments: Record<string, any> = {};

    if (successRate < 0.7) {
      adjustments.treeSearchDepth = 'increased';
      adjustments.samplingTemperature = 'decreased';
    } else if (successRate > 0.9) {
      adjustments.samplingTemperature = 'increased'; // Explore more
    }

    return adjustments;
  }

  /**
   * Commits the optimized path back to the Reasoning Layer.
   */
  applyOptimization(strategyId: string, optimizedStrategy: Strategy): boolean {
    // In a real system, this would call an API or update a database in the Reasoning Layer
    this.activeStrategies.set(strategyId, optimizedStrategy);
    console.log(`Optimization applied to strategy ${strategyId}: ${optimizedStrategy.name}`);
    return true;
  }

  registerStrategy(strategy: Strategy): void {
    this.activeStrategies.set(strategy.id, strategy);
  }
}
