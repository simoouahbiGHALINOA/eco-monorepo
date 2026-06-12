/**
 * Evolutionary Loop Blueprint
 * ===========================
 * 
 * The Evolutionary Loop is a closed-loop self-improvement system that allows the 
 * ECO brain to observe its own performance, diagnose failures, and evolve its 
 * codebase or configuration autonomously.
 * 
 * ## 1. Architectural Flow
 * 
 * The loop consists of four primary stages:
 * 
 * ### Stage A: Observability (The Senses)
 * - **Input:** System traces, health metrics, agent task outcomes.
 * - **Process:** The `ObservabilityLayer` monitors for anomalies (e.g., latency spikes, 
 *   repeated agent failures, or degraded health scores).
 * - **Trigger:** When an `AnomalyReport` is generated with a severity of 'medium' or 'high', 
 *   it triggers the Evolutionary Loop.
 * 
 * ### Stage B: Cognition (The Brain)
 * - **Input:** `AnomalyReport` + relevant `TraceContext` + `MemoryGraph` state.
 * - **Process:** 
 *   1. `DecisionOrchestrator` analyzes the anomaly to determine if it's a transient 
 *      issue or a systemic flaw.
 *   2. `AIOrchestrator` generates a hypothesis for the root cause.
 *   3. A specialized `SelfImprovementAgent` proposes a fix:
 *      - **Code Fix:** A refactor or new plugin.
 *      - **Prompt Fix:** Update to an agent's system prompt.
 *      - **Config Fix:** Adjustment of system parameters.
 * 
 * ### Stage C: Evolution (The Codebase)
 * - **Input:** Proposed fix (code/config).
 * - **Process:**
 *   1. **Generation:** The `AutoCodeGenerationAgent` implements the fix.
 *   2. **Isolation:** The fix is compiled/packaged and deployed into the `WasmSandbox`.
 *   3. **Validation:** The system runs a "Regression Suite" within the sandbox to 
 *      ensure the fix solves the anomaly without introducing new bugs.
 *   4. **Deployment:** If validated, the fix is applied via a PR or direct commit 
 *      (subject to guardrails).
 * 
 * ### Stage D: Verification (The Feedback)
 * - **Input:** Post-deployment metrics.
 * - **Process:** The `ObservabilityLayer` monitors the specific metric that triggered 
 *   the loop.
 * - **Reinforcement:** The result (Success/Failure) is written back to the `MemoryGraph` 
 *   as a "Lesson Learned," improving future diagnostic accuracy.
 * 
 * ## 2. Safety Guardrails
 * 
 * To prevent catastrophic self-corruption, the following guardrails are implemented:
 * 
 * 1. **Human-in-the-Loop (HITL):** All codebase changes require a human approval 
 *    signature unless the environment is set to `AUTO_EVOLVE = true`.
 * 2. **Sandbox Isolation:** No generated code is executed directly on the host; 
 *    it must pass `WasmSandbox` validation.
 * 3. **Rollback Mechanism:** Every evolution step creates a system snapshot. 
 *    If health scores drop post-evolution, the system automatically reverts.
 * 4. **Complexity Limit:** The brain is forbidden from modifying the `EvolutionaryLoop` 
 *    controller itself without extreme-level authorization.
 * 
 * ## 3. Sequence Diagram
 * 
 * ```mermaid
 * sequenceDiagram
 *     participant Obs as ObservabilityLayer
 *     participant Brain as DecisionOrchestrator
 *     participant Agent as SelfImprovementAgent
 *     participant Sandbox as WasmSandbox
 *     participant Code as Codebase/Git
 *     participant Mem as MemoryGraph
 * 
 *     Obs->>Brain: Anomaly Detected (AnomalyReport)
 *     Brain->>Agent: Analyze & Propose Fix
 *     Agent->>Sandbox: Deploy Candidate Fix
 *     Sandbox->>Sandbox: Run Validation Tests
 *     Sandbox-->>Agent: Validation Result (Pass/Fail)
 *     Agent->>Code: Submit PR / Apply Fix (HITL Approval)
 *     Code-->>Obs: System Updated
 *     Obs->>Obs: Monitor Metrics
 *     Obs->>Mem: Store Outcome (Reinforcement)
 * ```
 */

import { AnomalyReport, HealthScore } from '../types.js';
import { AgentTask, AIResponse } from '../types.js';

/**
 * Represents the state of an ongoing evolutionary cycle.
 */
export interface EvolutionCycle {
  cycleId: string;
  anomalyId: string;
  startTime: number;
  status: 'diagnosing' | 'proposing' | 'testing' | 'deploying' | 'verifying' | 'completed' | 'failed';
  hypothesis: string;
  proposedChange: EvolutionChange;
  validationResult?: SandboxTestResult;
  metricImprovement?: number; // Percentage improvement
}

/**
 * The type of change being proposed to the system.
 */
export interface EvolutionChange {
  type: 'code' | 'prompt' | 'config';
  targetFile?: string;
  diff: string;
  rationale: string;
  riskLevel: 'low' | 'medium' | 'high';
}

/**
 * Result of the safety testing in the WASM Sandbox.
 */
export interface SandboxTestResult {
  passed: boolean;
  logs: string[];
  executionTime: number;
  resourceUsage: {
    cpu: number;
    memory: number;
  };
}

/**
 * Controller responsible for managing the end-to-end evolutionary loop.
 */
export interface EvolutionaryLoopController {
  /**
   * Starts a new evolution cycle based on a detected anomaly.
   */
  initiateEvolution(anomaly: AnomalyReport): Promise<EvolutionCycle>;

  /**
   * Validates a proposed change within the WASM sandbox.
   */
  validateChange(cycleId: string, change: EvolutionChange): Promise<SandboxTestResult>;

  /**
   * Applies the change to the codebase after validation and approval.
   */
  applyEvolution(cycleId: string): Promise<{ commitHash: string; status: 'success' | 'failed' }>;

  /**
   * Verifies if the evolution actually solved the problem.
   */
  verifyImprovement(cycleId: string): Promise<number>;
}

/**
 * Specialized agent that analyzes system failures and generates improvements.
 */
export interface SelfImprovementAgent {
  /**
   * Analyzes the anomaly and trace to propose a technical fix.
   */
  proposeFix(anomaly: AnomalyReport, context: any): Promise<EvolutionChange>;

  /**
   * Refines the fix based on sandbox failure logs.
   */
  refineFix(change: EvolutionChange, failureLogs: string[]): Promise<EvolutionChange>;

  /**
   * Summarizes the evolution for the human operator.
   */
  generateEvolutionReport(cycle: EvolutionCycle): Promise<string>;
}
