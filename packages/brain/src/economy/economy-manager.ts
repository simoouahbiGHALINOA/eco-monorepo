import { 
  EntityId, 
  EconomyConfig, 
  DEFAULT_ECONOMY_CONFIG, 
  Transaction, 
  BalanceState,
  ComputeBid,
  PricingSnapshot,
  Auction,
  MarketPrice
} from './types.js';

export class EconomyManager {
  private balances: BalanceState = {};
  private ledger: Transaction[] = [];
  private config: EconomyConfig;
  private activeBids: Map<string, ComputeBid> = new Map();
  
  // Dynamic pricing factors
  private demandFactor = 1.0;
  private lastPriceUpdate = Date.now();

  constructor(config: EconomyConfig = DEFAULT_ECONOMY_CONFIG) {
    this.config = config;
  }

  /**
   * Initializes an entity with a starting balance.
   */
  public registerEntity(entityId: EntityId, initialBalance: number = this.config.initialBalance): void {
    this.balances[entityId] = initialBalance;
  }

  /**
   * Gets the current balance of an entity.
   */
  public getBalance(entityId: EntityId): number {
    return this.balances[entityId] ?? 0;
  }

  /**
   * Dynamic Pricing Engine
   * Calculates current price based on demand (number of active bids/tasks)
   */
  public getCurrentPricing(): PricingSnapshot {
    const demand = this.activeBids.size;
    // Simple pricing model: basePrice * (1 + demand/10)
    this.demandFactor = 1.0 + (demand / 10);
    
    return {
      cpuPrice: this.config.baseComputePrice * this.demandFactor,
      gpuPrice: this.config.baseComputePrice * 5 * this.demandFactor, // GPU is 5x more expensive
      timestamp: Date.now()
    };
  }

  /**
   * Compute Bidding System
   * Allows an agent to bid for priority on a specific task.
   */
  public placeBid(entityId: EntityId, taskId: string, amount: number): ComputeBid | null {
    const balance = this.getBalance(entityId);
    if (balance < amount) return null;

    // Calculate priority boost based on bid amount relative to current pricing
    const pricing = this.getCurrentPricing();
    const priorityBoost = amount / (pricing.cpuPrice + 0.1);

    const bid: ComputeBid = {
      taskId,
      entityId,
      bidAmount: amount,
      timestamp: Date.now(),
      priorityBoost
    };

    this.activeBids.set(taskId, bid);
    return bid;
  }

  /**
   * Auction Resource
   * Selects the winner based on the highest bid for a specific resource type.
   */
  public auctionResource(resourceType: string, bids: ComputeBid[]): Auction {
    let winnerId: EntityId | null = null;
    let winningBid = 0;

    for (const bid of bids) {
      if (bid.bidAmount > winningBid) {
        winningBid = bid.bidAmount;
        winnerId = bid.entityId;
      }
    }

    return {
      resourceType,
      bids,
      winnerId,
      winningBid,
      timestamp: Date.now()
    };
  }

  /**
   * Dynamic Pricing Engine
   * Calculates current price based on demand (number of active bids/tasks)
   */
  public calculateDynamicPrice(resourceType: string, demand: number): MarketPrice {
    const basePrice = resourceType === 'gpu' ? this.config.baseComputePrice * 5 : this.config.baseComputePrice;
    const price = basePrice * (1.0 + (demand / 10));
    
    return {
      resourceType,
      price,
      demand,
      timestamp: Date.now()
    };
  }

  /**
   * Resolves a bid: charges the entity and removes the bid from active tracking.
   */
  public resolveBid(taskId: string): number {
    const bid = this.activeBids.get(taskId);
    if (!bid) return 0;

    const amount = bid.bidAmount;
    const entityId = bid.entityId;
    
    if (this.charge(entityId, amount, `Compute Bid for task ${taskId}`)) {
      this.activeBids.delete(taskId);
      return amount;
    }
    
    return 0;
  }

  /**
   * Cost vs Latency Engine
   * Helps agents decide if they should bid based on their urgency
   */
  public suggestBid(urgency: number, budget: number): number {
    const pricing = this.getCurrentPricing();
    const suggested = pricing.cpuPrice * urgency;
    return Math.min(suggested, budget);
  }

  /**
   * Gets the priority boost for a task if a bid exists.
   */
  public getPriorityBoost(taskId: string): number {
    return this.activeBids.get(taskId)?.priorityBoost ?? 0;
  }

  /**
   * Charges an entity for an operation.
   */
  public charge(entityId: EntityId, amount: number, reason: string): boolean {
    const currentBalance = this.getBalance(entityId);
    if (currentBalance < amount) return false;

    this.balances[entityId] = currentBalance - amount;
    this.recordTransaction('SYSTEM', entityId, amount, reason);
    return true;
  }

  public transfer(fromId: EntityId, toId: EntityId, amount: number, reason: string): boolean {
    const fromBalance = this.getBalance(fromId);
    if (fromBalance < amount) return false;

    this.balances[fromId] = fromBalance - amount;
    this.balances[toId] = (this.balances[toId] ?? 0) + amount;
    this.recordTransaction(fromId, toId, amount, reason);
    return true;
  }

  public reward(entityId: EntityId, amount: number, reason: string): void {
    this.balances[entityId] = (this.balances[entityId] ?? 0) + amount;
    this.recordTransaction('SYSTEM', entityId, amount, reason);
  }

  public canAfford(entityId: EntityId, operation: keyof typeof DEFAULT_ECONOMY_CONFIG.costs): boolean {
    const cost = this.config.costs[operation];
    return this.getBalance(entityId) >= cost;
  }

  public chargeOperation(entityId: EntityId, operation: keyof typeof DEFAULT_ECONOMY_CONFIG.costs): boolean {
    const cost = this.config.costs[operation];
    return this.charge(entityId, cost, `Operation: ${operation}`);
  }

  public rewardAchievement(entityId: EntityId, achievement: keyof typeof DEFAULT_ECONOMY_CONFIG.rewards): void {
    const reward = this.config.rewards[achievement];
    this.reward(entityId, reward, `Achievement: ${achievement}`);
  }

  private recordTransaction(from: EntityId | 'SYSTEM', to: EntityId | 'SYSTEM', amount: number, reason: string): void {
    const transaction: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      from,
      to,
      amount,
      timestamp: Date.now(),
      reason,
    };
    this.ledger.push(transaction);
  }

  public getLedger(): Transaction[] {
    return [...this.ledger];
  }

  public getBalances(): BalanceState {
    return { ...this.balances };
  }
}
