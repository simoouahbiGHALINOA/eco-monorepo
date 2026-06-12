import { z } from 'zod';
import type { 
  Event, 
  EventType, 
  AIRequest, 
  AIResponse, 
  AgentTask, 
  MemoryNode, 
  MemoryEdge, 
  TenantContext, 
  MemoryPacket, 
  OrchestrationConfig 
} from '@eco/contracts';

/**
 * Core Brain Types
 * We export types from @eco/contracts to maintain a single source of truth
 * while providing a convenient central export point within the brain package.
 */

export type { 
  Event, 
  EventType, 
  AIRequest, 
  AIResponse, 
  AgentTask, 
  MemoryNode, 
  MemoryEdge, 
  TenantContext,
  MemoryPacket,
  OrchestrationConfig
};

export interface ContextFrame {
  correlationId: string;
  tenantId: string;
  userId?: string;
  sessionState: Record<string, any>;
  history: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: number;
  }>;
  metadata: Record<string, any>;
}

export interface UserIdentity {
  id: string;
  name: string;
  email: string;
  roles: string[];
  attributes: Record<string, any>;
}

export interface Permission {
  resource: string;
  action: string;
  effect: 'allow' | 'deny';
  conditions?: Record<string, any>;
}

export interface RequestContext {
  requestId: string;
  userId: string;
  tenantId: string;
  timestamp: number;
  path: string;
  method: string;
  headers: Record<string, string>;
  body?: any;
  user?: UserIdentity;
  traceId?: string;
  spanId?: string;
  requiredPermission?: string;
}

export interface TraceContext {
  traceId: string;
  spanId: string;
  parentId?: string;
  startTime: number;
  endTime?: number;
  metadata: Record<string, any>;
}

export interface HealthScore {
  overall: number;
  components: Record<string, number>;
  status: 'healthy' | 'degraded' | 'critical';
  lastUpdated: number;
}

export interface AnomalyReport {
  id: string;
  traceId: string;
  severity: 'low' | 'medium' | 'high';
  pattern: string;
  detectedAt: number;
  suggestedAction: string;
}

export interface CompressedMemory {
  id: string;
  content: string;
  properties: Record<string, any>;
  score: number;
}

export const EventSchema = z.object({
  id: z.string().uuid(),
  type: z.string(),
  version: z.number().default(1),
  payload: z.any(),
  metadata: z.record(z.any()),
});

export default {
  EventSchema,
};
