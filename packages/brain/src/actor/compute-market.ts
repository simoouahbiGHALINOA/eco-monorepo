import { EntityId } from '../economy/types.js';
import { GpuCpuTokenBilling } from '../kernel/gpu-cpu-token-billing.js';
import { EconomyManager } from '../economy/economy-manager.js';

export interface TaskBid {
  taskId: string;
  agentId: string;
  amount: number;
  timestamp: number;
}

export interface ComputeTask {
  id: string;
  requesterId: string;
  requirements: {
    cpuMs: number;
    memoryMb: number;
    tokens: number;
    gpuCycles: number;
  };
  status: 'open' | 'assigned' | 'completed' | 'failed';
  assignedAgentId?: string;
  bidAmount?: number;
}

export class ComputeMarket {
  private tasks: Map<string, ComputeTask> = new Map();
  private bids: Map<string, TaskBid[]> = new Map();
  private billing: GpuCpuTokenBilling;
  private economy: EconomyManager;

  constructor(economy: EconomyManager, billing: GpuCpuTokenBilling) {
    this.economy = economy;
    this.billing = billing;
  }

  /**
   * Posts a task to the market for agents to bid on.
   */
  public postTask(task: Omit<ComputeTask, 'status' | 'assignedAgentId' | 'bidAmount'>): string {
    const taskId = task.id;
    this.tasks.set(taskId, {
      ...task,
      status: 'open',
    });
    return taskId;
  }

  /**
   * Allows an agent to place a bid on a task.
   */
  public placeBid(taskId: string, agentId: string, amount: number): boolean {
    const task = this.tasks.get(taskId);
    if (!task || task.status !== 'open') return false;

    // Ensure agent has enough credits to bid (escrow)
    const balance = this.economy.getBalance(agentId as EntityId);
    if (balance < amount) return false;

    if (!this.bids.has(taskId)) {
      this.bids.set(taskId, []);
    }

    this.bids.get(taskId)!.push({
      taskId,
      agentId,
      amount,
      timestamp: Date.now(),
    });

    return true;
  }

  /**
   * Selects the best bid (highest bid for quality/speed or lowest for cost) 
   * and assigns the task.
   */
  public assignTask(taskId: string): string | null {
    const task = this.tasks.get(taskId);
    if (!task || task.status !== 'open') return null;

    const taskBids = this.bids.get(taskId);
    if (!taskBids || taskBids.length === 0) return null;

    // Simple logic: Highest bidder wins (competitive market)
    const winningBid = taskBids.reduce((prev, current) => 
      (prev.amount > current.amount) ? prev : current
    );

    task.assignedAgentId = winningBid.agentId;
    task.bidAmount = winningBid.amount;
    task.status = 'assigned';

    return winningBid.agentId;
  }

  /**
   * Completes the task and handles the financial transfer.
   */
  public async completeTask(taskId: string, cpuTime: number, memoryUsage: number, tokens: number, gpuCycles: number): Promise<boolean> {
    const task = this.tasks.get(taskId);
    if (!task || task.status !== 'assigned' || !task.assignedAgentId) return false;

    const agentId = task.assignedAgentId;
    const requesterId = task.requesterId;

    // Calculate actual cost based on kernel billing
    const actualCost = this.billing.calculateCost(
      {} as any, // ExecutionContext mock
      cpuTime,
      memoryUsage,
      tokens,
      gpuCycles
    );

    // The payment is the bid amount, but we can also factor in the actual cost
    const payment = Math.max(task.bidAmount || 0, actualCost);

    // Transfer credits from requester to executor
    const success = this.economy.transfer(
      requesterId as EntityId, 
      agentId as EntityId, 
      payment, 
      `Task ${taskId} completion payment`
    );

    if (success) {
      task.status = 'completed';
      return true;
    }

    return false;
  }

  public getTask(taskId: string): ComputeTask | undefined {
    return this.tasks.get(taskId);
  }
}
