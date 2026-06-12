import { ExecutionContext } from './execution-context.js';

export interface BillingRates {
  cpuMs: number;      // Cost per millisecond of CPU time
  memoryMb: number;   // Cost per MB of memory
  token: number;       // Cost per token
  gpuCycle: number;    // Cost per GPU cycle/unit
}

export class GpuCpuTokenBilling {
  private defaultRates: BillingRates = {
    cpuMs: 0.0001,
    memoryMb: 0.001,
    token: 0.005,
    gpuCycle: 0.01,
  };

  /**
   * Calculates the cost of a task based on its resource consumption.
   */
  public calculateCost(
    ctx: ExecutionContext, 
    cpuTime: number, 
    memoryUsage: number, 
    tokens: number, 
    gpuCycles: number
  ): number {
    const cpuCost = cpuTime * this.defaultRates.cpuMs;
    const memCost = memoryUsage * this.defaultRates.memoryMb;
    const tokenCost = tokens * this.defaultRates.token;
    const gpuCost = gpuCycles * this.defaultRates.gpuCycle;

    return cpuCost + memCost + tokenCost + gpuCost;
  }

  /**
   * Deducts the calculated cost from an agent's budget.
   * This would typically integrate with an EconomyManager.
   */
  public async billEntity(entityId: string, amount: number): Promise<{ success: boolean; remainingBudget: number }> {
    // In a real implementation, this would call the EconomyManager.
    // For now, we simulate the billing process.
    console.log(`[Billing] Charging entity ${entityId}: ${amount.toFixed(4)} units`);
    
    // Mocking a successful transaction
    return {
      success: true,
      remainingBudget: 1000 - amount // Mock budget
    };
  }

  public setRates(rates: Partial<BillingRates>): void {
    this.defaultRates = { ...this.defaultRates, ...rates };
  }
}
