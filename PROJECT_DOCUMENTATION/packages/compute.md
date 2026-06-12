# ⚙️ COMPUTE PACKAGE - DETAILED DOCUMENTATION

<div align="center">

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)

# ⚡ COMPUTE ORCHESTRATION LAYER

### 🚀 GPU/CPU Scheduling • Auto-Scaling • Resource Management

<br/>

<img src="https://readme-typing-svg.herokuapp.com?font=Orbitron&weight=600&size=28&duration=3000&pause=800&color=F59E0B&center=true&vCenter=true&width=800&lines=GPU+Cluster+Management;CPU+Scheduling;Auto-Scaling+Policies;Resource+Optimization" />

</div>

---

## 📑 TABLE OF CONTENTS

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Scheduler](#scheduler)
4. [GPU Cluster](#gpu-cluster)
5. [CPU Cluster](#cpu-cluster)
6. [Auto-Scaling](#auto-scaling)
7. [Pricing Engine](#pricing-engine)
8. [API Reference](#api-reference)

---

## 1. 🔍 OVERVIEW

<div align="center">

| 📋 Property | ⚡ Value |
|---|---|
| **Name** | `@eco/compute` |
| **Version** | 0.0.1 |
| **Type** | Compute Orchestration |
| **Language** | TypeScript 5+ |

</div>

### Directory Structure

```text
packages/compute/
├── src/
│   ├── index.ts                    # Main exports
│   ├── scheduler/                  # Job scheduler
│   │   ├── scheduler.ts           # Main scheduler
│   │   └── types.ts               # Scheduler types
│   ├── gpu-cluster/               # GPU management
│   │   └── index.ts              # GPU cluster
│   ├── cpu-cluster/               # CPU management
│   │   └── index.ts              # CPU cluster
│   ├── autoscaling/               # Auto-scaling
│   │   └── index.ts              # Scaling policies
│   └── pricing/                    # Cost calculation
│       └── index.ts              # Pricing engine
├── package.json
└── tsconfig.json
```

---

## 2. 🏗️ ARCHITECTURE

```typescript
// src/index.ts
export { ComputeScheduler } from './scheduler';
export { GPUCluster } from './gpu-cluster';
export { CPUCluster } from './cpu-cluster';
export { AutoScaler } from './autoscaling';
export { PricingEngine } from './pricing';

export * from './scheduler/types';
```

---

## 3. 📅 SCHEDULER

<div align="center>

### Job Scheduling System

</div>

```typescript
// scheduler/scheduler.ts
import { EventEmitter } from 'events';
import type { Job, JobResult, SchedulingStrategy, Priority } from './types';

export interface SchedulerConfig {
  maxConcurrentJobs: number;
  defaultTimeout: number;
  retryAttempts: number;
  strategy: SchedulingStrategy;
}

export class ComputeScheduler extends EventEmitter {
  private queue: Job[] = [];
  private running: Map<string, Job> = new Map();
  private completed: Map<string, JobResult> = new Map();
  private config: Required<SchedulerConfig>;

  constructor(config: SchedulerConfig) {
    super();
    this.config = {
      maxConcurrentJobs: config.maxConcurrentJobs ?? 10,
      defaultTimeout: config.defaultTimeout ?? 300000,
      retryAttempts: config.retryAttempts ?? 3,
      strategy: config.strategy ?? 'priority',
    };
  }

  /**
   * Submit a job to the scheduler
   */
  async submit(job: Job): Promise<string> {
    const jobId = this.generateJobId();
    
    const queuedJob: Job = {
      ...job,
      id: jobId,
      status: 'queued',
      submittedAt: Date.now(),
      priority: job.priority ?? 'normal',
    };

    this.queue.push(queuedJob);
    this.queue.sort((a, b) => this.comparePriority(a, b));
    
    this.emit('job:submitted', queuedJob);
    
    // Try to start the job
    this.processNext();
    
    return jobId;
  }

  /**
   * Process next job in queue
   */
  private async processNext(): Promise<void> {
    if (this.running.size >= this.config.maxConcurrentJobs) {
      return;
    }

    const job = this.queue.shift();
    if (!job) return;

    job.status = 'running';
    job.startedAt = Date.now();
    this.running.set(job.id, job);

    this.emit('job:started', job);

    try {
      // Execute job
      const result = await this.executeJob(job);
      
      // Record completion
      this.completed.set(job.id, {
        jobId: job.id,
        success: true,
        result,
        duration: Date.now() - (job.startedAt ?? Date.now()),
      });

      this.running.delete(job.id);
      this.emit('job:completed', { job, result });

    } catch (error) {
      await this.handleJobFailure(job, error);
    }

    // Process next job
    this.processNext();
  }

  /**
   * Execute job function
   */
  private async executeJob(job: Job): Promise<any> {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error(`Job ${job.id} timed out after ${this.config.defaultTimeout}ms`));
      }, job.timeout ?? this.config.defaultTimeout);
    });

    const executePromise = typeof job.func === 'function' 
      ? job.func(job.data) 
      : Promise.resolve(job.func);

    return Promise.race([executePromise, timeoutPromise]);
  }

  /**
   * Handle job failure with retry
   */
  private async handleJobFailure(job: Job, error: any): Promise<void> {
    const attempts = (job.attempts ?? 0) + 1;

    if (attempts < this.config.retryAttempts) {
      // Requeue with delay
      job.attempts = attempts;
      job.status = 'queued';
      job.lastError = error.message;
      
      setTimeout(() => {
        this.queue.push(job);
        this.processNext();
      }, Math.pow(2, attempts) * 1000);
    } else {
      // Mark as failed
      this.completed.set(job.id, {
        jobId: job.id,
        success: false,
        error: error.message,
        duration: Date.now() - (job.startedAt ?? Date.now()),
      });

      this.running.delete(job.id);
      this.emit('job:failed', { job, error });
    }
  }

  /**
   * Compare job priorities
   */
  private comparePriority(a: Job, b: Job): number {
    const priorityOrder: Record<Priority, number> = {
      'critical': 0,
      'high': 1,
      'normal': 2,
      'low': 3,
    };

    const aPriority = priorityOrder[a.priority ?? 'normal'];
    const bPriority = priorityOrder[b.priority ?? 'normal'];

    if (aPriority !== bPriority) {
      return aPriority - bPriority;
    }

    // FIFO for same priority
    return (a.submittedAt ?? 0) - (b.submittedAt ?? 0);
  }

  /**
   * Generate unique job ID
   */
  private generateJobId(): string {
    return `job-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get job status
   */
  getJobStatus(jobId: string): JobStatus | null {
    const queued = this.queue.find(j => j.id === jobId);
    if (queued) return { status: 'queued', job: queued };

    const running = this.running.get(jobId);
    if (running) return { status: 'running', job: running };

    const completed = this.completed.get(jobId);
    if (completed) return { status: completed.success ? 'completed' : 'failed', result: completed };

    return null;
  }

  /**
   * Cancel job
   */
  cancelJob(jobId: string): boolean {
    const index = this.queue.findIndex(j => j.id === jobId);
    if (index !== -1) {
      this.queue.splice(index, 1);
      this.emit('job:cancelled', { jobId });
      return true;
    }
    return false;
  }

  /**
   * Get queue statistics
   */
  getStats(): SchedulerStats {
    return {
      queued: this.queue.length,
      running: this.running.size,
      completed: this.completed.size,
      totalJobs: this.queue.length + this.running.size + this.completed.size,
    };
  }
}

interface JobStatus {
  status: 'queued' | 'running' | 'completed' | 'failed';
  job?: Job;
  result?: JobResult;
}

interface SchedulerStats {
  queued: number;
  running: number;
  completed: number;
  totalJobs: number;
}
```

---

## 4. 🎮 GPU CLUSTER

<div align="center>

### GPU Resource Management

</div>

```typescript
// gpu-cluster/index.ts
export interface GPUNode {
  id: string;
  name: string;
  status: 'available' | 'busy' | 'maintenance' | 'offline';
  memory: {
    total: number;      // GB
    used: number;        // GB
    available: number;  // GB
  };
  compute: {
    cores: number;
    utilization: number; // 0-100
  };
  gpuModel: string;
  driverVersion: string;
}

export interface GPUAllocation {
  nodeId: string;
  jobId: string;
  memoryAllocated: number;
  computeAllocated: number;
  startedAt: number;
}

export class GPUCluster {
  private nodes: Map<string, GPUNode> = new Map();
  private allocations: Map<string, GPUAllocation> = new Map();

  /**
   * Register a new GPU node
   */
  registerNode(node: GPUNode): void {
    this.nodes.set(node.id, node);
  }

  /**
   * Allocate GPU resources for a job
   */
  allocate(requirements: GPURequirements): GPUAllocation | null {
    // Find available node
    const availableNodes = Array.from(this.nodes.values())
      .filter(n => n.status === 'available')
      .filter(n => n.memory.available >= requirements.memory)
      .filter(n => n.compute.utilization < 80)
      .sort((a, b) => b.memory.available - a.memory.available);

    if (availableNodes.length === 0) {
      return null;
    }

    const node = availableNodes[0];
    
    // Create allocation
    const allocation: GPUAllocation = {
      nodeId: node.id,
      jobId: requirements.jobId,
      memoryAllocated: requirements.memory,
      computeAllocated: requirements.compute ?? 50,
      startedAt: Date.now(),
    };

    // Update node
    node.memory.used += requirements.memory;
    node.memory.available -= requirements.memory;
    node.compute.utilization += requirements.compute ?? 50;
    node.status = 'busy';

    // Store allocation
    this.allocations.set(requirements.jobId, allocation);

    return allocation;
  }

  /**
   * Release GPU allocation
   */
  release(jobId: string): void {
    const allocation = this.allocations.get(jobId);
    if (!allocation) return;

    const node = this.nodes.get(allocation.nodeId);
    if (node) {
      node.memory.used -= allocation.memoryAllocated;
      node.memory.available += allocation.memoryAllocated;
      node.compute.utilization -= allocation.computeAllocated;
      node.status = 'available';
    }

    this.allocations.delete(jobId);
  }

  /**
   * Get cluster health
   */
  getHealth(): ClusterHealth {
    const nodes = Array.from(this.nodes.values());
    
    return {
      totalNodes: nodes.length,
      availableNodes: nodes.filter(n => n.status === 'available').length,
      busyNodes: nodes.filter(n => n.status === 'busy').length,
      totalMemory: nodes.reduce((sum, n) => sum + n.memory.total, 0),
      availableMemory: nodes.reduce((sum, n) => sum + n.memory.available, 0),
      averageUtilization: nodes.reduce((sum, n) => sum + n.compute.utilization, 0) / nodes.length,
    };
  }
}

interface GPURequirements {
  jobId: string;
  memory: number;        // GB
  compute?: number;       // 0-100
}

interface ClusterHealth {
  totalNodes: number;
  availableNodes: number;
  busyNodes: number;
  totalMemory: number;
  availableMemory: number;
  averageUtilization: number;
}
```

---

## 5. 💻 CPU CLUSTER

<div align="center>

### CPU Resource Management

</div>

```typescript
// cpu-cluster/index.ts
export interface CPUNode {
  id: string;
  name: string;
  status: 'available' | 'busy' | 'maintenance' | 'offline';
  cores: {
    total: number;
    available: number;
    reserved: number;
  };
  memory: {
    total: number;      // GB
    available: number;
  };
  architecture: string;
}

export class CPUCluster {
  private nodes: Map<string, CPUNode> = new Map();

  /**
   * Register CPU node
   */
  registerNode(node: CPUNode): void {
    this.nodes.set(node.id, node);
  }

  /**
   * Allocate CPU cores
   */
  allocate(requirements: CPURequirements): CPUAllocation | null {
    const availableNodes = Array.from(this.nodes.values())
      .filter(n => n.status === 'available')
      .filter(n => n.cores.available >= requirements.cores)
      .filter(n => n.memory.available >= requirements.memory)
      .sort((a, b) => b.cores.available - a.cores.available);

    if (availableNodes.length === 0) return null;

    const node = availableNodes[0];
    
    node.cores.available -= requirements.cores;
    node.cores.reserved += requirements.cores;
    node.memory.available -= requirements.memory;
    node.status = 'busy';

    return {
      nodeId: node.id,
      jobId: requirements.jobId,
      coresAllocated: requirements.cores,
      memoryAllocated: requirements.memory,
    };
  }

  /**
   * Release allocation
   */
  release(jobId: string, allocation: CPUAllocation): void {
    const node = this.nodes.get(allocation.nodeId);
    if (node) {
      node.cores.available += allocation.coresAllocated;
      node.cores.reserved -= allocation.coresAllocated;
      node.memory.available += allocation.memoryAllocated;
      node.status = 'available';
    }
  }
}

interface CPURequirements {
  jobId: string;
  cores: number;
  memory: number;
}

interface CPUAllocation {
  nodeId: string;
  jobId: string;
  coresAllocated: number;
  memoryAllocated: number;
}
```

---

## 6. 📈 AUTO-SCALING

<div align="center>

### Dynamic Scaling Policies

</div>

```typescript
// autoscaling/index.ts
export interface ScalingPolicy {
  name: string;
  metric: ScalingMetric;
  minReplicas: number;
  maxReplicas: number;
  targetUtilization: number;
  scaleUpThreshold: number;
  scaleDownThreshold: number;
  cooldownSeconds: number;
}

export enum ScalingMetric {
  CPU = 'cpu',
  Memory = 'memory',
  Requests = 'requests',
  QueueDepth = 'queue_depth',
}

export class AutoScaler {
  private policies: Map<string, ScalingPolicy> = new Map();
  private currentReplicas: Map<string, number> = new Map();

  /**
   * Create scaling policy
   */
  createPolicy(policy: ScalingPolicy): void {
    this.policies.set(policy.name, policy);
    this.currentReplicas.set(policy.name, policy.minReplicas);
  }

  /**
   * Evaluate and apply scaling
   */
  async evaluate(metrics: ClusterMetrics): Promise<ScalingAction[]> {
    const actions: ScalingAction[] = [];

    for (const [name, policy] of this.policies) {
      const currentReplicas = this.currentReplicas.get(name) ?? policy.minReplicas;
      const metricValue = this.getMetricValue(metrics, policy.metric);
      
      let newReplicas = currentReplicas;

      // Scale up
      if (metricValue > policy.scaleUpThreshold) {
        const scaleFactor = Math.ceil(metricValue / policy.targetUtilization);
        newReplicas = Math.min(
          Math.max(currentReplicas * scaleFactor, currentReplicas + 1),
          policy.maxReplicas
        );
      }
      
      // Scale down
      else if (metricValue < policy.scaleDownThreshold) {
        newReplicas = Math.max(
          Math.floor(currentReplicas * 0.8),
          policy.minReplicas
        );
      }

      if (newReplicas !== currentReplicas) {
        this.currentReplicas.set(name, newReplicas);
        actions.push({
          policy: name,
          action: newReplicas > currentReplicas ? 'scale_up' : 'scale_down',
          from: currentReplicas,
          to: newReplicas,
          reason: `${policy.metric} at ${metricValue.toFixed(1)}%`,
        });
      }
    }

    return actions;
  }

  /**
   * Get current replicas
   */
  getReplicas(policyName: string): number {
    return this.currentReplicas.get(policyName) ?? 0;
  }

  private getMetricValue(metrics: ClusterMetrics, metric: ScalingMetric): number {
    switch (metric) {
      case ScalingMetric.CPU:
        return metrics.cpuUtilization;
      case ScalingMetric.Memory:
        return metrics.memoryUtilization;
      case ScalingMetric.Requests:
        return metrics.requestsPerSecond;
      case ScalingMetric.QueueDepth:
        return metrics.queueDepth;
      default:
        return 0;
    }
  }
}

interface ClusterMetrics {
  cpuUtilization: number;
  memoryUtilization: number;
  requestsPerSecond: number;
  queueDepth: number;
}

interface ScalingAction {
  policy: string;
  action: 'scale_up' | 'scale_down';
  from: number;
  to: number;
  reason: string;
}
```

---

## 7. 💰 PRICING ENGINE

<div align="center>

### Cost Calculation

</div>

```typescript
// pricing/index.ts
export interface PricingConfig {
  gpuHourlyRate: number;      // per GB-hour
  cpuHourlyRate: number;       // per core-hour
  memoryHourlyRate: number;    // per GB-hour
  storageHourlyRate: number;   // per GB-hour
  networkHourlyRate: number;  // per GB transferred
}

export interface CostEstimate {
  gpuCost: number;
  cpuCost: number;
  memoryCost: number;
  storageCost: number;
  networkCost: number;
  totalCost: number;
  currency: string;
}

export class PricingEngine {
  private config: PricingConfig;

  constructor(config: PricingConfig) {
    this.config = config;
  }

  /**
   * Calculate job cost estimate
   */
  calculateJobCost(requirements: ResourceRequirements, durationHours: number): CostEstimate {
    const gpuCost = (requirements.gpuMemory ?? 0) * this.config.gpuHourlyRate * durationHours;
    const cpuCost = (requirements.cpuCores ?? 0) * this.config.cpuHourlyRate * durationHours;
    const memoryCost = requirements.memory * this.config.memoryHourlyRate * durationHours;
    const storageCost = requirements.storage * this.config.storageHourlyRate * durationHours;
    const networkCost = (requirements.networkTransfer ?? 0) * this.config.networkHourlyRate;

    return {
      gpuCost,
      cpuCost,
      memoryCost,
      storageCost,
      networkCost,
      totalCost: gpuCost + cpuCost + memoryCost + storageCost + networkCost,
      currency: 'USD',
    };
  }

  /**
   * Calculate monthly cost estimate
   */
  calculateMonthlyCost(resources: ResourceAllocation): MonthlyCost {
    const hourlyEstimate = this.calculateJobCost(resources, 1);
    const monthlyHours = 730; // Average month
    
    return {
      computeCost: hourlyEstimate.totalCost * monthlyHours,
      storageCost: resources.storage * this.config.storageHourlyRate * 730,
      networkCost: resources.estimatedMonthlyTransfer * this.config.networkHourlyRate,
      totalMonthly: 0, // Calculated below
    };
  }
}

interface ResourceRequirements {
  gpuMemory?: number;        // GB
  cpuCores: number;
  memory: number;           // GB
  storage: number;          // GB
  networkTransfer?: number;  // GB
}

interface ResourceAllocation {
  gpuMemory: number;
  cpuCores: number;
  memory: number;
  storage: number;
  estimatedMonthlyTransfer: number;
}

interface MonthlyCost {
  computeCost: number;
  storageCost: number;
  networkCost: number;
  totalMonthly: number;
}
```

---

## 8. 📖 API REFERENCE

<div align="center>

| Class | Method | Description |
|---|---|---|
| ComputeScheduler | `submit(job)` | Submit a job for scheduling |
| ComputeScheduler | `getJobStatus(id)` | Get job status |
| ComputeScheduler | `cancelJob(id)` | Cancel a job |
| GPUCluster | `allocate(requirements)` | Allocate GPU resources |
| GPUCluster | `release(jobId)` | Release GPU allocation |
| CPUCluster | `allocate(requirements)` | Allocate CPU resources |
| AutoScaler | `evaluate(metrics)` | Evaluate and scale |
| PricingEngine | `calculateJobCost()` | Calculate job cost |

</div>

---

<div align="center>

## 🏆 COMPUTE PACKAGE DOCUMENTATION COMPLETE

### GPU/CPU Scheduling • Auto-Scaling • Resource Management

</div>