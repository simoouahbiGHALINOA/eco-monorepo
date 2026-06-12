import { ResourceRequirements } from '../kernel/types.js';

export interface ServiceMapping {
  serviceId: string;
  defaultRequirements: ResourceRequirements;
}

export class ServiceRegistry {
  private static readonly mappings: Map<string, ServiceMapping> = new Map([
    ['analyze_data', { serviceId: 'python-ai', defaultRequirements: { cpu: 20, memory: 512, timeLimit: 30000 } }],
    ['search_index', { serviceId: 'search-engine', defaultRequirements: { cpu: 15, memory: 256, timeLimit: 20000 } }],
    ['summarize_text', { serviceId: 'python-ai', defaultRequirements: { cpu: 20, memory: 512, timeLimit: 25000 } }],
    ['kg_query', { serviceId: 'kg-service', defaultRequirements: { cpu: 10, memory: 512, timeLimit: 15000 } }],
    ['generate_report', { serviceId: 'python-ai', defaultRequirements: { cpu: 30, memory: 1024, timeLimit: 40000 } }],
    ['general_process', { serviceId: 'generic-worker', defaultRequirements: { cpu: 10, memory: 256, timeLimit: 30000 } }],
    ['compute_physics', { serviceId: 'rust-compute', defaultRequirements: { cpu: 50, memory: 256, timeLimit: 10000 } }],
    ['default', { serviceId: 'generic-worker', defaultRequirements: { cpu: 10, memory: 256, timeLimit: 30000 } }],
  ]);

  /**
   * Maps an action type to its corresponding service and resource requirements.
   */
  static getMapping(action: string): ServiceMapping {
    return this.mappings.get(action) || this.mappings.get('default')!;
  }

  /**
   * Returns all registered actions for debugging or validation.
   */
  static getRegisteredActions(): string[] {
    return Array.from(this.mappings.keys());
  }
}
