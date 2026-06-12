export type FidelityLevel = 'Low' | 'Medium' | 'High' | 'Ultra';

export interface TwinState<T = any> {
  id: string;
  entityType: string;
  state: T;
  timestamp: number;
  version: number;
  fidelity: FidelityLevel;
  lastSync: number;
}

export interface StateDelta<T = any> {
  entityId: string;
  changes: Partial<T>;
  timestamp: number;
  source: 'real-world' | 'simulation' | 'agent-action';
}

export interface SyncStatus {
  isSynchronized: boolean;
  drift: number; // Difference between real-world and twin state
  lastSyncError?: Error;
}

export interface SimulationScenario {
  id: string;
  name: string;
  initialState: TwinState;
  parameters: Record<string, any>;
  timeAcceleration: number; // e.g., 1.0 = real time, 60.0 = 1 hour per minute
  branchId?: string;
}

export interface SimulationResult<T = any> {
  scenarioId: string;
  projectedState: TwinState<T>;
  confidenceScore: number; // 0 to 1
  divergencePoint: number; // Timestamp where simulation diverged from reality
  outcomes: string[];
}

export interface StateProjection {
  currentTime: number;
  targetTime: number;
  possibleFutures: SimulationResult[][]; // Array of potential paths
}

export interface ISimulationEngine {
  runScenario(scenario: SimulationScenario): Promise<SimulationResult>;
  branchState(state: TwinState, branchId: string): TwinState;
  accelerateTime(factor: number): void;
  projectFuture(state: TwinState, actions: any[], duration: number): Promise<StateProjection>;
}

export interface ITwinMirror {
  sync(realWorldState: any): Promise<SyncStatus>;
  getState(): TwinState;
  applyDelta(delta: StateDelta): void;
  setFidelity(level: FidelityLevel): void;
}
