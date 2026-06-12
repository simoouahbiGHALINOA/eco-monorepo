export type EntityId = string;

export interface EconomyConfig {
  costs: {
    llmCall: number;
    wasmExecution: number;
    memoryRetrieval: number;
    apiCall: number;
    [key: string]: number;
  };
  rewards: {
    taskCompletion: number;
    optimization: number;
    [key: string]: number;
  };
  initialBalance: number;
  baseComputePrice: number; // Base price per compute unit
}

export const DEFAULT_ECONOMY_CONFIG: EconomyConfig = {
  costs: {
    llmCall: 10,
    wasmExecution: 2,
    memoryRetrieval: 1,
    apiCall: 5,
  },
  rewards: {
    taskCompletion: 20,
    optimization: 15,
  },
  initialBalance: 100,
  baseComputePrice: 1,
};

export interface Transaction {
  id: string;
  from: EntityId | 'SYSTEM';
  to: EntityId | 'SYSTEM';
  amount: number;
  timestamp: number;
  reason: string;
}

export interface BalanceState {
  [entityId: string]: number;
}

export interface ComputeBid {
  taskId: string;
  entityId: EntityId;
  bidAmount: number;
  timestamp: number;
  priorityBoost: number; // How much this bid increases the effective priority
}

export interface Auction {
  resourceType: string;
  bids: ComputeBid[];
  winnerId: EntityId | null;
  winningBid: number;
  timestamp: number;
}

export interface MarketPrice {
  resourceType: string;
  price: number;
  demand: number;
  timestamp: number;
}

export interface PricingSnapshot {
  cpuPrice: number;
  gpuPrice: number;
  timestamp: number;
}
