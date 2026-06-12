import { SimulationEngine, SimulationResult } from './simulation-engine.js';
import { ExecutionGraph } from '../compiler/types.js';

export interface UniverseConfig {
  id: string;
  overrides: Record<string, any>;
}

export class ParallelUniverses {
  constructor(private engine: SimulationEngine) {}

  /**
   * Runs multiple simulations in parallel with different parameters to find the optimal strategy.
   */
  async runParallelSimulations(graph: ExecutionGraph, configs: UniverseConfig[]): Promise<Map<string, SimulationResult>> {
    const results = new Map<string, SimulationResult>();
    
    const simulationPromises = configs.map(async (config) => {
      const result = await this.engine.simulate(graph, config.overrides);
      results.set(config.id, result);
      return { id: config.id, result };
    });

    await Promise.all(simulationPromises);
    return results;
  }

  /**
   * Finds the optimal configuration among parallel universes based on success and execution time.
   */
  findOptimalStrategy(results: Map<string, SimulationResult>): string | null {
    let bestUniverseId: string | null = null;
    let minTime = Infinity;

    for (const [id, result] of Array.from(results.entries())) {
      if (result.success) {
        if (result.executionTime < minTime) {
          minTime = result.executionTime;
          bestUniverseId = id;
        }
      }
    }

    return bestUniverseId;
  }
}
