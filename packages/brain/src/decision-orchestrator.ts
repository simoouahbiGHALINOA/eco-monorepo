import { Intent, IntentParser } from './compiler/intent-parser.js';
import { AIIntent } from './compiler/types.js';
import { WorkflowCompiler } from './compiler/workflow-compiler.js';
import { ExecutionGraph, TaskId } from './compiler/types.js';
import { ExecutionKernel } from './kernel/index.js';
import { ExecutionTask } from './kernel/types.js';

export class DecisionOrchestrator {
  private compiler: WorkflowCompiler;

  constructor() {
    this.compiler = new WorkflowCompiler();
  }

  /**
   * Takes a high-level Intent and orchestrates the creation of an Execution Graph.
   * This is the "Reasoning Bridge" that converts a goal into a plan.
   */
  async orchestrate(intent: Intent, aiIntent: AIIntent): Promise<ExecutionGraph> {
    console.log(`[DecisionOrchestrator] Orchestrating plan for goal: ${intent.goal}`);
    
    // The WorkflowCompiler handles the transformation of AIIntent (steps) into a DAG
    const graph = this.compiler.compile(aiIntent);
    
    console.log(`[DecisionOrchestrator] Generated DAG with ${graph.nodes.size} tasks.`);
    return graph;
  }

  /**
   * Helper to convert a Graph node into a Kernel-executable task.
   */
  mapNodeToKernelTask(nodeId: TaskId, graph: ExecutionGraph, priority: 'low' | 'medium' | 'high'): ExecutionTask {
    const node = graph.nodes.get(nodeId)!;
    return {
      id: node.id,
      entityId: 'brain-orchestrator',
      priority: this.mapPriority(priority),
      requirements: node.requirements,
      action: async () => {
        return `Executing action ${node.action} with params ${JSON.stringify(node.params)}`;
      },
      createdAt: Date.now(),
    } as ExecutionTask;
  }

  private mapPriority(p: 'low' | 'medium' | 'high'): any {
    switch(p) {
      case 'high': return 'HIGH';
      case 'medium': return 'MEDIUM';
      case 'low': return 'LOW';
      default: return 'MEDIUM';
    }
  }
}

export const decisionOrchestrator = new DecisionOrchestrator();
