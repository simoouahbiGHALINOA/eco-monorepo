import { 
  ActorState, 
  Goal, 
  GoalStatus, 
  ActorMessage, 
  ActorCapabilities,
  Personality
} from './types.js';
import { EconomyManager } from '../economy/economy-manager.js';
import { ExecutionKernel } from '../kernel/index.js';
import { EntityId } from '../economy/types.js';
import { GoalManager } from './goal-manager.js';
import { SocialEngine } from './social-engine.js';
import { WorkflowCompiler } from '../compiler/workflow-compiler.js';
import { AIIntent } from '../compiler/types.js';
import { memoryGraph } from '@eco/memory-graph';
import { MemoryNode } from '../types.js';

export class AutonomousActor {
  private state: ActorState;
  private capabilities: ActorCapabilities;
  private economy: EconomyManager;
  private kernel: ExecutionKernel;
  private goalManager: GoalManager;
  private socialEngine: SocialEngine;
  private compiler: WorkflowCompiler;

  constructor(
    id: string, 
    capabilities: ActorCapabilities, 
    economy: EconomyManager, 
    kernel: ExecutionKernel,
    personality: Personality = { cooperation: 0.5, ambition: 0.5, curiosity: 0.5 }
  ) {
    this.state = {
      id,
      walletId: id,
      memoryId: `mem_${id}`,
      currentGoalId: null,
      goalStack: [],
      personality,
      resourcesConsumed: { cpu: 0, gpu: 0, memory: 0 },
      metadata: {}
    };
    this.capabilities = capabilities;
    this.economy = economy;
    this.kernel = kernel;
    
    this.goalManager = new GoalManager(this.state);
    this.socialEngine = new SocialEngine(this.economy);
    this.compiler = new WorkflowCompiler();
    
    // Register with economy
    this.economy.registerEntity(id as EntityId);
  }

  public getId(): string {
    return this.state.id;
  }

  public getPersonality(): Personality {
    return this.state.personality;
  }

  public getCapabilities(): ActorCapabilities {
    return this.capabilities;
  }

  /**
   * Goal Management
   */
  public addGoal(goalData: Omit<Goal, 'id' | 'status' | 'createdAt' | 'updatedAt'>): string {
    return this.goalManager.addGoal(goalData);
  }

  public async processNextGoal() {
    const goal = this.goalManager.getNextPendingGoal();
    if (!goal) return null;

    this.state.currentGoalId = goal.id;
    this.goalManager.updateGoalStatus(goal.id, 'in_progress');
    
    console.log(`[Actor ${this.state.id}] Pursuing goal: ${goal.description}`);
    
    return this.executeGoal(goal);
  }

  /**
   * Calculates a bid for a task based on goal priority and current credits.
   */
  public calculateBid(task: any, goalPriority: number): number {
    const balance = this.economy.getBalance(this.state.walletId as EntityId);
    const personality = this.state.personality;
    
    // Base bid is proportional to priority and ambition
    const baseBid = goalPriority * (1 + personality.ambition);
    
    // Adjust based on available balance (don't spend more than 20% of balance on a single bid)
    const maxBid = balance * 0.2;
    
    return Math.min(baseBid, maxBid);
  }

  private async executeGoal(goal: Goal) {
    try {
      // 1. Convert goal to AIIntent for the compiler
      const intent: AIIntent = {
        goal: goal.description,
        steps: [
          {
            id: `step_1_${goal.id}`,
            description: `Initial analysis for ${goal.description}`,
            action: 'analyze_context',
            params: { goalId: goal.id }
          },
          {
            id: `step_2_${goal.id}`,
            description: `Execute primary action for ${goal.description}`,
            action: 'execute_primary',
            params: { goalId: goal.id },
            dependsOn: [`step_1_${goal.id}`]
          }
        ]
      };

      // 2. Compile goal into a DAG
      const graph = this.compiler.compile(intent);
      
      // 3. Execute the DAG through the kernel
      for (const taskId of graph.executionOrder) {
        const node = graph.nodes.get(taskId)!;
        
        const bidAmount = this.calculateBid(node, goal.priority);
        this.economy.placeBid(this.state.walletId as EntityId, taskId, bidAmount);

        await this.kernel.execute({
          id: taskId,
          priority: goal.priority > 5 ? 'HIGH' : 'MEDIUM',
          requirements: node.requirements,
          action: async () => {
            console.log(`[Actor ${this.state.id}] Executing task ${taskId} for goal ${goal.id}`);
            
            // Memory Evolution: Update importance of memories used for this task
            // In a real scenario, we'd identify which memory nodes were accessed
            await this.updateMemoryImportance(taskId, goal.priority);
            
            return { success: true };
          }
        });
      }

      this.goalManager.updateGoalStatus(goal.id, 'completed');
      this.economy.rewardAchievement(this.state.id as EntityId, 'task_completed');
    } catch (e) {
      console.error(`[Actor ${this.state.id}] Goal ${goal.id} failed:`, e);
      this.goalManager.updateGoalStatus(goal.id, 'failed');
    } finally {
      this.state.currentGoalId = null;
    }
  }

  private async updateMemoryImportance(nodeId: string, goalPriority: number) {
    // Importance delta is based on goal priority
    const delta = goalPriority * 0.1;
    await memoryGraph.updateImportance(this.state.id, nodeId, delta);
  }

  public async promoteToShared(nodeId: string, confidence: number) {
    const knowledge = await memoryGraph.retrieveKnowledge(this.state.id, nodeId);
    if (!knowledge.node) return false;

    // Reputation is simulated here as a property of the actor's state or a fixed value
    const reputation = (this.state.metadata.reputation as number) || 60;
    
    const success = await memoryGraph.publishToShared(knowledge.node, confidence, reputation);
    if (success) {
      console.log(`[Actor ${this.state.id}] Successfully promoted memory ${nodeId} to shared layer`);
    }
    return success;
  }

  /**
   * Social Interactions
   */
  public async shareResource(targetActor: AutonomousActor, resource: { type: string, value: any }) {
    return this.socialEngine.cooperate(this, targetActor, resource);
  }

  public async contestResource(targetActor: AutonomousActor, resourceId: string) {
    return this.socialEngine.compete(this, targetActor, resourceId);
  }

  /**
   * Delegation
   */
  public async delegateTask(targetActor: AutonomousActor, goalDescription: string, priority: number) {
    console.log(`[Actor ${this.state.id}] Delegating ${goalDescription} to Actor ${targetActor.getId()}`);
    
    const payment = 10; 
    if (this.economy.transfer(this.state.walletId as EntityId, targetActor.getId() as EntityId, payment, `Delegation: ${goalDescription}`)) {
      targetActor.addGoal({
        description: `Delegated: ${goalDescription}`,
        priority,
        dependencies: []
      });
      return true;
    }
    return false;
  }

  /**
   * Resource Tracking
   */
  public trackConsumption(cpu: number, gpu: number, memory: number) {
    this.state.resourcesConsumed.cpu += cpu;
    this.state.resourcesConsumed.gpu += gpu;
    this.state.resourcesConsumed.memory += memory;
  }

  public getState(): ActorState {
    return { ...this.state };
  }
}
