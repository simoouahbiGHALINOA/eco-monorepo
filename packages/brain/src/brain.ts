import { IntentParser, Intent } from './compiler/intent-parser.js';
import { DecisionOrchestrator } from './decision-orchestrator.js';
import { ExecutionKernel, KernelConfig } from './kernel/index.js';
import { ExecutionGraph } from './compiler/types.js';

export class Brain {
  private intentParser: IntentParser;
  private orchestrator: DecisionOrchestrator;
  private kernel: ExecutionKernel;

  constructor(kernelConfig: KernelConfig) {
    this.intentParser = new IntentParser();
    this.orchestrator = new DecisionOrchestrator();
    this.kernel = new ExecutionKernel(kernelConfig);
  }

  /**
   * The main entry point for the system.
   * User Input -> Intent -> Plan -> Execution
   */
  async processRequest(text: string, context: Record<string, any> = {}) {
    console.log(`\n--- Brain Processing Request: "${text}" ---`);

    // 1. Intent Parsing
    const intent = await this.intentParser.parse(text, context);
    const aiIntent = await this.intentParser.translateToAIIntent(intent);
    console.log(`[Brain] Intent parsed. Goal: ${intent.goal}, Priority: ${intent.priority}`);

    // 2. Decision Orchestration (Planning)
    const graph = await this.orchestrator.orchestrate(intent, aiIntent);
    console.log(`[Brain] Plan generated. Execution order: ${graph.executionOrder.join(' -> ')}`);

    // 3. Execution via Kernel
    const results: Record<string, string> = {};
    
    // We execute tasks in the order defined by the graph
    for (const taskId of graph.executionOrder) {
      const kernelTask = this.orchestrator.mapNodeToKernelTask(taskId, graph, intent.priority);
      
      console.log(`[Brain] Dispatching task ${taskId} to kernel...`);
      const executionId = await this.kernel.execute(kernelTask);
      results[taskId] = executionId;
    }

    console.log(`[Brain] All tasks dispatched. Execution IDs:`, results);
    return {
      intent,
      graph,
      executionIds: results
    };
  }

  // Expose kernel for monitoring in demos
  getKernel() {
    return this.kernel;
  }
}
