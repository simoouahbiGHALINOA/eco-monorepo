export type EventType = string;
export interface Event<T = any> {
    id: string;
    type: EventType;
    version: number;
    payload: T;
    metadata: Record<string, any>;
}
export type EventSchema = Event & {};
export type AgentActionRequested = Event<{
    agentId: string;
    action: string;
    params: any;
}>;
export type MemoryNodeCreated = Event<{
    nodeId: string;
    tenantId: string;
    content: string;
}>;
