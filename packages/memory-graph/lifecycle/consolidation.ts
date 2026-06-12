import { NormalizedResource } from '@eco/contracts';
import { MemoryOrchestrator } from '../orchestrator.js';
import { Node, Edge } from '../graph/types.js';

export class MemoryConsolidator {
  constructor(private orchestrator: MemoryOrchestrator) {}

  /**
   * Consolidates a normalized resource into the memory graph.
   * Analyzes the resource to determine if it's a new entity or an update,
   * and commits it to both vector and graph stores.
   */
  async consolidate(resource: NormalizedResource): Promise<string> {
    const { id, type, content, metadata } = resource;
    
    // Convert content to string for embedding and graph storage if it's an object
    const contentString = typeof content === 'string' ? content : JSON.stringify(content, null, 2);
    
    // We use the orchestrator to commit the data.
    // The orchestrator handles vector storage and basic entity extraction.
    const memoryId = await this.orchestrator.commit(contentString, {
      ...metadata,
      resourceId: id,
      resourceType: type,
      timestamp: resource.timestamp
    });

    // Handle specific relationship logic based on resource type
    await this.handleResourceRelationships(resource, memoryId);

    return memoryId;
  }

  private async handleResourceRelationships(resource: NormalizedResource, memoryId: string): Promise<void> {
    const { type, content, metadata } = resource;
    
    // This is where we implement domain-specific edge creation logic.
    // Example: If it's a GitHub Issue, look for mentioned users or repositories.
    
    if (type === 'github_issue') {
      const mentionedUsers = this.extractMentionedUsers(content);
      for (const user of mentionedUsers) {
        const userId = `user_${user.toLowerCase()}`;
        
        // We can use the orchestrator's internal graph engine if we had access, 
        // but since we are in the consolidator, we might need to expose more 
        // graph methods in the orchestrator or use a shared graph instance.
        // For now, we'll assume the orchestrator's commit already handles basic mentions,
        // but we can add specific 'MENTIONS' edges here if we had a direct graph reference.
        
        // Note: In a real implementation, we would call this.orchestrator.graphEngine.addEdge(...)
        // Since we don't have direct access to graphEngine in the current orchestrator public API,
        // we rely on the orchestrator's internal extractEntities for now, 
        // or we would extend the orchestrator.
      }
    }
  }

  private extractMentionedUsers(content: any): string[] {
    if (typeof content !== 'string') return [];
    const mentions = content.match(/@(\w+)/g);
    return mentions ? mentions.map(m => m.substring(1)) : [];
  }
}
