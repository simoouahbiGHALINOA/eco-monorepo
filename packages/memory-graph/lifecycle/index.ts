import { NormalizedResource } from '../../data-fabric/transformation/index.js';
import { MemoryConsolidator } from './consolidation.js';

export class ConsolidationPipeline {
  constructor(private consolidator: MemoryConsolidator) {}

  /**
   * Processes a batch of normalized resources and consolidates them into memory.
   * @param resources Array of NormalizedResource objects to process.
   * @returns A promise that resolves to an array of memory IDs created/updated.
   */
  async processBatch(resources: NormalizedResource[]): Promise<string[]> {
    const results: string[] = [];
    
    // Process resources in parallel to improve throughput
    const promises = resources.map(async (resource) => {
      try {
        const memoryId = await this.consolidator.consolidate(resource);
        return memoryId;
      } catch (error) {
        console.error(`Failed to consolidate resource ${resource.id}:`, error);
        return null;
      }
    });

    const outcomes = await Promise.all(promises);
    
    // Filter out nulls from failed consolidations
    return outcomes.filter((id): id is string => id !== null);
  }
}
