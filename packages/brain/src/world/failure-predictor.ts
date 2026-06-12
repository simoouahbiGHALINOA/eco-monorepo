import { SimulationResult } from './simulation-engine.js';

export interface FailurePrediction {
  taskId: string;
  probability: number;
  reason: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export class FailurePredictor {
  /**
   * Analyzes simulation results to predict potential bottlenecks or failures.
   */
  predict(results: SimulationResult[]): FailurePrediction[] {
    const predictions: FailurePrediction[] = [];
    const taskFailureCounts: Record<string, number> = {};
    const totalSimulations = results.length;

    results.forEach(res => {
      res.failures.forEach(fail => {
        taskFailureCounts[fail.taskId] = (taskFailureCounts[fail.taskId] || 0) + 1;
      });
    });

    for (const [taskId, count] of Object.entries(taskFailureCounts)) {
      const probability = count / totalSimulations;
      
      let severity: FailurePrediction['severity'] = 'low';
      if (probability > 0.8) severity = 'critical';
      else if (probability > 0.5) severity = 'high';
      else if (probability > 0.2) severity = 'medium';

      predictions.push({
        taskId,
        probability,
        reason: `Task failed in ${count} out of ${totalSimulations} simulations.`,
        severity
      });
    }

    return predictions.sort((a, b) => b.probability - a.probability);
  }
}
