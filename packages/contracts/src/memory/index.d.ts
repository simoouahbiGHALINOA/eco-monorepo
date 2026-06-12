export interface MemoryNode {
    id: string;
    type: 'entity' | 'concept' | 'fact';
    value: string;
    properties: Record<string, any>;
    importanceScore: number;
    lastAccessed: number;
    decayRate: number;
}
export interface MemoryEdge {
    from: string;
    to: string;
    relation: string;
    weight: number;
    properties: Record<string, any>;
}
export interface MemoryPacket {
    content: string;
    metadata: any;
    score: number;
    relatedNodes?: any[];
    source: 'vector' | 'graph' | 'hybrid';
}
export interface OrchestrationConfig {
    vectorSize?: number;
    defaultContextLimit?: number;
    embeddingModel?: string;
}
export type MemoryNodeDTO = {
    id: string;
    label: string;
    properties: Record<string, any>;
    vector?: number[];
};
export type MemoryEdgeDTO = {
    id: string;
    source: string;
    target: string;
    relation: string;
};
