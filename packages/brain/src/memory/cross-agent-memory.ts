import { MemoryNode, MemoryEdge } from '../types.js';
import { CompressedMemory } from './compression-engine.js';

export enum MemoryScope {
  PRIVATE = 'private',
  PUBLIC = 'public',
  SHARED = 'shared'
}

export interface MemoryRequest {
  requestId: string;
  requesterId: string;
  topic: string;
  embedding: number[];
  precisionRequirement: 'low' | 'medium' | 'high';
  timestamp: number;
}

export interface KnowledgeTransfer {
  senderId: string;
  receiverId: string;
  memory: MemoryNode | CompressedMemory;
  reputationScore: number;
  timestamp: number;
}

export class CrossAgentMemoryManager {
  private publicRegistry: Map<string, Set<string>> = new Map(); // topic -> memoryIds
  private agentReputations: Map<string, number> = new Map();

  /**
   * Registers a memory as public for other agents to find.
   */
  publishMemory(agentId: string, memoryId: string, topic: string): void {
    if (!this.publicRegistry.has(topic)) {
      this.publicRegistry.set(topic, new Set());
    }
    this.publicRegistry.get(topic)!.add(memoryId);
  }

  /**
   * Handles a request for knowledge from another agent.
   */
  async handleMemoryRequest(request: MemoryRequest): Promise<MemoryNode[] | CompressedMemory[]> {
    const memories = this.publicRegistry.get(request.topic);
    if (!memories) return [];

    // In a real system, this would perform a vector search across the public registry
    // For now, we return the associated memories
    return Array.from(memories) as any;
  }

  /**
   * Allows a high-reputation agent to push knowledge to another agent.
   */
  async transferKnowledge(transfer: KnowledgeTransfer, targetAgentMemory: Map<string, MemoryNode>): Promise<boolean> {
    const senderRep = this.agentReputations.get(transfer.senderId) || 0;
    
    // Only allow transfer if sender has sufficient reputation (e.g., > 0.7)
    if (senderRep < 0.7 && transfer.reputationScore < 0.7) {
      return false;
    }

    targetAgentMemory.set(transfer.memory.id, transfer.memory as MemoryNode);
    return true;
  }

  setReputation(agentId: string, score: number): void {
    this.agentReputations.set(agentId, score);
  }

  getReputation(agentId: string): number {
    return this.agentReputations.get(agentId) || 0;
  }
}

export const crossAgentMemory = new CrossAgentMemoryManager();
