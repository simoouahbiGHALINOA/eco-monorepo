import { SimulationEngine, SimulationResult } from './simulation-engine.js';
import { ExecutionGraph } from '../compiler/types.js';

export interface Scenario {
  name: string;
  overrides: Record<string, any>;
  graph: ExecutionGraph;
}

export class ScenarioBuilder {
  constructor(private engine: SimulationEngine) {}

  /**
   * Creates and runs a 'What-If' scenario.
   */
  async runWhatIf(scenario: Scenario): Promise<SimulationResult> {
    console.log(`Running scenario: ${scenario.name}...`);
    return await this.engine.simulate(scenario.graph, scenario.overrides);
  }

  /**
   * Helper to create a scenario where a specific agent fails.
   */
  async simulateAgentFailure(agentId: string, graph: ExecutionGraph): Promise<SimulationResult> {
    return this.runWhatIf({
      name: `Agent Failure: ${agentId}`,
      overrides: {
        [`remove_${agentId}`]: true
      },
      graph
    });
  }

  /**
   * Helper to create a scenario where resource quotas are reduced.
   */
  async simulateResourceConstraint(resource: string, reductionFactor: number, graph: ExecutionGraph): Promise<SimulationResult> {
    return this.runWhatIf({
      name: `Resource Constraint: ${resource} reduced by ${reductionFactor * 100}%`,
      overrides: {
        [`${resource}_reduction`]: reductionFactor
      },
      graph
    });
  }
}
