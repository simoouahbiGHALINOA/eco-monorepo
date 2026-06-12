import { AIRequest, AIResponse, AgentTask } from './types.js';
import { globalModelRouter } from './model-router.js';
import { memoryGraph } from '@eco/memory-graph';
import { contextFabric } from './context-fabric.js';
import { eventOS } from './event-os-bus.js';
import { globalSystemCore } from './system-core.js';

export class AgentOrchestrator {
  async processGoal(goal: string, tenantId: string, correlationId: string): Promise<AIResponse> {
    console.log(`[AgentOrchestrator] Decomposing goal: ${goal}`);

    // 1. Initialize Context
    const frame = await contextFabric.getFrame(correlationId) || await contextFabric.createFrame(tenantId, undefined, correlationId);

    // 2. Decompose Goal into Sub-tasks using the Model Router
    const decompositionPrompt = `Decompose the following goal into a sequence of executable sub-tasks: ${goal}`;
    const model = await globalModelRouter.route({ prompt: decompositionPrompt, complexity: 'high' });
    const decompositionResult = await globalModelRouter.callModel(model, decompositionPrompt);
    
    // Mock decomposition into tasks
    const tasks: AgentTask[] = [
      { id: 'task-1', goal: 'Retrieve relevant knowledge', input: goal, status: 'pending', dependencies: [] },
      { id: 'task-2', goal: 'Synthesize answer', input: 'results from task-1', status: 'pending', dependencies: ['task-1'] },
    ];

    // 3. Execute Tasks
    let finalResult = '';
    for (const task of tasks) {
      task.status = 'running';
      console.log(`[AgentOrchestrator] Executing task ${task.id}: ${task.goal}`);
      
      // Integrate with GlobalSystemCore for execution
      const taskExecution = await globalSystemCore.handleRequest({
        type: 'execute_task',
        taskId: task.id,
        goal: task.goal,
        tenantId
      });

      // Mock result merging
      task.result = `Result of ${task.goal}`;
      task.status = 'completed';
      finalResult += `\n${task.result}`;
    }

    // 4. Final Synthesis
    const synthesisPrompt = `Based on these results: ${finalResult}, provide a final answer to: ${goal}`;
    const finalModel = await globalModelRouter.route({ prompt: synthesisPrompt, complexity: 'medium' });
    const finalContent = await globalModelRouter.callModel(finalModel, synthesisPrompt);

    // 5. Update Context and Memory
    await contextFabric.appendHistory(correlationId, 'assistant', finalContent);
    await memoryGraph.storeNode(tenantId, {
      id: crypto.randomUUID(),
      type: 'fact',
      value: `User asked about ${goal} and received answer.`,
      properties: { correlationId },
      importanceScore: 1.0,
      lastAccessed: Date.now(),
      decayRate: 0.01
    });

    return {
      content: finalContent,
      modelUsed: finalModel,
      usage: { promptTokens: 1000, completionTokens: 500 },
    };
  }
}

export const agentOrchestrator = new AgentOrchestrator();
