import { MemoryNode, MemoryEdge } from '../types.js';
import { cloudAL, DatabaseType } from '@eco/storage'; 
import { memoryDecay } from './memory-decay.js';
import { rustMemoryManager } from '../rust-manager.js';

export class MemoryGraph {
  private readonly nodeNamespace = 'memory_nodes';
  private readonly edgeNamespace = 'memory_edges';
  private readonly sharedNamespace = 'shared_knowledge';

  async storeNode(tenantId: string, node: MemoryNode): Promise<void> {
    console.log(`[MemoryGraph] Storing node ${node.id} for tenant ${tenantId}`);
    await cloudAL.database.execute({
      type: DatabaseType.NOSQL,
      query: `INSERT INTO ${this.nodeNamespace} (id, tenantId, data) VALUES (?, ?, ?)`,
      params: [node.id, tenantId, JSON.stringify(node)],
    });
  }

  async storeEdge(tenantId: string, edge: MemoryEdge): Promise<void> {
    console.log(`[MemoryGraph] Storing edge ${edge.from}->${edge.to} for tenant ${tenantId}`);
    await cloudAL.database.execute({
      type: DatabaseType.NOSQL,
      query: `INSERT INTO ${this.edgeNamespace} (from, to, tenantId, data) VALUES (?, ?, ?, ?)`,
      params: [edge.from, edge.to, tenantId, JSON.stringify(edge)],
    });
  }

  async retrieveKnowledge(tenantId: string, entityId: string): Promise<{ node?: MemoryNode, relations: MemoryEdge[] }> {
    console.log(`[MemoryGraph] Retrieving knowledge for entity ${entityId} in tenant ${tenantId}`);
    
    const nodeRes = await cloudAL.database.execute({
      type: DatabaseType.NOSQL,
      query: `SELECT data FROM ${this.nodeNamespace} WHERE id = ? AND tenantId = ?`,
      params: [entityId, tenantId],
    });

    const edgeRes = await cloudAL.database.execute({
      type: DatabaseType.NOSQL,
      query: `SELECT data FROM ${this.edgeNamespace} WHERE (from = ? OR to = ?) AND tenantId = ?`,
      params: [entityId, entityId, tenantId],
    });

    return {
      node: nodeRes.data[0] ? JSON.parse(nodeRes.data[0].data) : undefined,
      relations: edgeRes.data.map(d => JSON.parse(d.data)),
    };
  }

  async queryGraph(tenantId: string, query: string): Promise<any[]> {
    console.log(`[MemoryGraph] Executing graph query: ${query}`);
    const res = await cloudAL.database.execute({
      type: DatabaseType.NOSQL,
      query: query,
      params: [tenantId],
    });
    return res.data;
  }

  // --- Evolution Engine Methods ---

  async updateImportance(tenantId: string, nodeId: string, scoreDelta: number): Promise<void> {
    const knowledge = await this.retrieveKnowledge(tenantId, nodeId);
    if (!knowledge.node) return;

    const node = knowledge.node;
    node.importanceScore += scoreDelta;
    node.lastAccessed = Date.now();

    await this.storeNode(tenantId, node);
  }

  async runForgettingCycle(tenantId: string, threshold: number = 0.1): Promise<number> {
    console.log(`[MemoryGraph] Running forgetting cycle for tenant ${tenantId} using Rust engine`);
    
    const nodes = await this.queryGraph(tenantId, `SELECT data FROM ${this.nodeNamespace} WHERE tenantId = ?`);
    const edges = await this.queryGraph(tenantId, `SELECT data FROM ${this.edgeNamespace} WHERE tenantId = ?`);
    
    const parsedNodes = nodes.map(row => JSON.parse(row.data));
    const parsedEdges = edges.map(row => JSON.parse(row.data));

    // Sync to Rust engine
    await rustMemoryManager.syncNodes(parsedNodes);
    await rustMemoryManager.syncEdges(parsedEdges);

    const deletedCount = rustMemoryManager.runForgettingCycle(
      Date.now(), 
      86400000 * 7, // Default 1 week half-life
      threshold
    );

    // Note: In a full implementation, we would identify which IDs were removed in Rust 
    // and delete them from the DB. For now, we demonstrate the speed of calculation.
    // To maintain TS state, we'll simulate the deletions based on the count.
    
    return deletedCount;
  }

  // --- Shared Memory Layer ---

  async publishToShared(fact: MemoryNode, confidence: number, agentReputation: number): Promise<boolean> {
    if (confidence < 0.8 || agentReputation < 50) {
      console.log(`[MemoryGraph] Publication rejected: low confidence (${confidence}) or reputation (${agentReputation})`);
      return false;
    }

    console.log(`[MemoryGraph] Publishing fact ${fact.id} to shared memory`);
    await cloudAL.database.execute({
      type: DatabaseType.NOSQL,
      query: `INSERT INTO ${this.sharedNamespace} (id, data) VALUES (?, ?)`,
      params: [fact.id, JSON.stringify(fact)],
    });
    return true;
  }

  async queryShared(query: string): Promise<MemoryNode[]> {
    console.log(`[MemoryGraph] Querying shared memory: ${query}`);
    const res = await cloudAL.database.execute({
      type: DatabaseType.NOSQL,
      query: `SELECT data FROM ${this.sharedNamespace} WHERE data LIKE ?`,
      params: [`%${query}%`],
    });
    return res.data.map(d => JSON.parse(d.data));
  }
}

export const memoryGraph = new MemoryGraph();
