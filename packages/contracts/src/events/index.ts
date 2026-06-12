export type EventType = string;

export interface Event<T = any> {
  id: string;
  type: EventType;
  version: number;
  payload: T;
  metadata: Record<string, any>;
}

export type EventSchema = Event & {
  // This is for zod schema representation if needed, 
  // but here we use it as the base type.
};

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
