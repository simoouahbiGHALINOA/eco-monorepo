import { WorkflowCompiler } from './workflow-compiler.js';
import { IntentParser } from './intent-parser.js';
import { ExecutionDAGBuilder } from './execution-dag-builder.js';
import { DependencyResolver } from './dependency-resolver.js';
import { ExecutionOptimizer } from './execution-optimizer.js';
import { RetryPlanner } from './retry-planner.js';
import { ExecutionGraph, AIIntent, IntentStep } from './types.js';

export class IntentCompiler {
  private parser: IntentParser;
  private dagBuilder: ExecutionDAGBuilder;
  private resolver: DependencyResolver;
  private optimizer: ExecutionOptimizer;
  private retryPlanner: RetryPlanner;

  constructor() {
    this.parser = new IntentParser();
    this.dagBuilder = new ExecutionDAGBuilder();
    this.resolver = new DependencyResolver();
    this.optimizer = new ExecutionOptimizer();
    this.retryPlanner = new RetryPlanner();
  }

  async compileIntent(input: string | AIIntent): Promise<ExecutionGraph> {
    let steps: IntentStep[];
    if (typeof input === 'string') {
      const intent = await this.parser.parse(input);
      const aiIntent = await this.parser.translateToAIIntent(intent);
      steps = aiIntent.steps;
    } else {
      steps = input.steps;
    }
    let graph = this.dagBuilder.build(steps);

    // 1. Resolve Dependencies
    const resolution = this.resolver.resolve(graph);
    if (resolution.missingDependencies.length > 0) {
      throw new Error(`Missing hard dependencies: ${resolution.missingDependencies.join(', ')}`);
    }
    graph = resolution.graph;

    // 2. Optimize Execution Plan
    graph = this.optimizer.optimize(graph);

    // 3. Plan Retries and Fallbacks
    graph = this.retryPlanner.plan(graph);

    return graph;
  }
}
 
export { WorkflowCompiler };
export * from './types.js';
