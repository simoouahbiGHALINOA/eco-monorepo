import { trace } from '@opentelemetry/api';
import pino from 'pino';
import { connect, JSONCodec } from 'nats';
import { TraceContext, HealthScore, AnomalyReport } from './types.js';

const logger = (pino as any)({
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-pretty',
    options: { colorize: true }
  }
});

const jc = JSONCodec();

export class ObservabilityLayer {
  private static instance: ObservabilityLayer;
  private natsConnection: any = null;
  
  private constructor() {
    this.initNats();
  }

  private async initNats() {
    try {
      this.natsConnection = await connect({ servers: process.env.NATS_URL || 'nats://localhost:4222' });
      logger.info('[ObservabilityLayer] Connected to NATS for telemetry emission');
    } catch (e) {
      logger.error({ err: e }, '[ObservabilityLayer] Failed to connect to NATS');
    }
  }

  public static getInstance(): ObservabilityLayer {
    if (!ObservabilityLayer.instance) {
      ObservabilityLayer.instance = new ObservabilityLayer();
    }
    return ObservabilityLayer.instance;
  }

  /**
   * Emit a telemetry event to the analytics pipeline via NATS
   */
  public async emitTelemetry(event: {
    event_type: string,
    level: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL',
    message: string,
    tenant_id: string,
    user_id?: string,
    payload?: any
  }): Promise<void> {
    if (!this.natsConnection) return;

    const { traceId, spanId } = this.getActiveTraceContext();
    
    const telemetryPayload = {
      event_id: crypto.randomUUID(),
      trace_id: traceId,
      span_id: spanId,
      tenant_id: event.tenant_id,
      user_id: event.user_id || 'system',
      event_type: event.event_type,
      level: event.level,
      message: event.message,
      payload: JSON.stringify(event.payload || {}),
      timestamp: new Date().toISOString(),
    };

    try {
      this.natsConnection.publish('telemetry.events', jc.encode(telemetryPayload));
    } catch (e) {
      logger.error({ err: e }, '[ObservabilityLayer] Failed to emit telemetry event');
    }
  }

  /**
   * Emit usage metrics (tokens, duration, etc.)
   */
  public async emitUsage(metric: {
    request_id: string,
    tenant_id: string,
    user_id: string,
    model_name: string,
    prompt_tokens: number,
    completion_tokens: number,
    api_endpoint: string,
    duration_ms: number,
  }): Promise<void> {
    if (!this.natsConnection) return;

    const { traceId } = this.getActiveTraceContext();
    
    const usagePayload = {
      ...metric,
      trace_id: traceId,
      total_tokens: metric.prompt_tokens + metric.completion_tokens,
      timestamp: new Date().toISOString(),
    };

    try {
      this.natsConnection.publish('telemetry.usage', jc.encode(usagePayload));
    } catch (e) {
      logger.error({ err: e }, '[ObservabilityLayer] Failed to emit usage metric');
    }
  }

  /**
   * Emit agent activity logs (goals, coalitions, outcomes)
   */
  public async emitAgentActivity(activity: {
    agent_id: string,
    tenant_id: string,
    action_type: string,
    goal: string,
    outcome: string,
    coalition_id?: string,
    decision_metadata?: any,
  }): Promise<void> {
    if (!this.natsConnection) return;

    const { traceId } = this.getActiveTraceContext();
    
    const activityPayload = {
      activity_id: crypto.randomUUID(),
      trace_id: traceId,
      tenant_id: activity.tenant_id,
      agent_id: activity.agent_id,
      coalition_id: activity.coalition_id || 'none',
      action_type: activity.action_type,
      goal: activity.goal,
      outcome: activity.outcome,
      decision_metadata: JSON.stringify(activity.decision_metadata || {}),
      timestamp: new Date().toISOString(),
    };

    try {
      this.natsConnection.publish('telemetry.agent', jc.encode(activityPayload));
    } catch (e) {
      logger.error({ err: e }, '[ObservabilityLayer] Failed to emit agent activity');
    }
  }

  /**
   * Distributed Tracing Engine
   * Integrates with OTel for real trace propagation
   */
  public getActiveTraceContext(): { traceId: string, spanId: string } {
    const activeSpan = trace.getActiveSpan();
    if (activeSpan) {
      const spanContext = activeSpan.spanContext();
      return {
        traceId: spanContext.traceId,
        spanId: spanContext.spanId,
      };
    }
    return { traceId: 'unknown', spanId: 'unknown' };
  }

  public createTraceContext(parentId?: string): TraceContext {
    const active = this.getActiveTraceContext();
    return {
      traceId: parentId || active.traceId,
      spanId: active.spanId,
      parentId: parentId,
      startTime: Date.now(),
      metadata: {},
    };
  }

  /**
   * Structured Logging with Trace Correlation
   */
  public async log(level: 'info' | 'warn' | 'error' | 'debug', message: string, extra: Record<string, any> = {}): Promise<void> {
    const { traceId, spanId } = this.getActiveTraceContext();
    
    const pinoLevel = level === 'debug' ? 'debug' : level === 'warn' ? 'warn' : level === 'error' ? 'error' : 'info';
    
    logger[pinoLevel]({
      traceId,
      spanId,
      ...extra,
      msg: message
    });

    // Also emit to ClickHouse via NATS
    await this.emitTelemetry({
      event_type: 'system_log',
      level: this.mapLogLevel(level),
      message: message,
      tenant_id: extra.tenantId || 'system',
      user_id: extra.userId,
      payload: extra
    });
  }

  private mapLogLevel(level: string): 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL' {
    switch(level) {
      case 'debug': return 'DEBUG';
      case 'warn': return 'WARN';
      case 'error': return 'ERROR';
      default: return 'INFO';
    }
  }

  /**
   * Anomaly Observability AI (Mocked for now, but tied to spans)
   */
  public async analyzeTraces(traces: TraceContext[]): Promise<AnomalyReport[]> {
    const anomalies: AnomalyReport[] = [];
    for (const trace of traces) {
      const duration = (trace.endTime || Date.now()) - trace.startTime;
      if (duration > 2000) {
        anomalies.push({
          id: crypto.randomUUID(),
          traceId: trace.traceId,
          severity: 'medium',
          pattern: 'LATENCY_SPIKE',
          detectedAt: Date.now(),
          suggestedAction: 'Scale service or optimize database query',
        });
      }
    }
    return anomalies;
  }

  public async calculateHealthScore(metrics: any): Promise<HealthScore> {
    const score = Math.random() * 100;
    return {
      overall: score,
      components: { gateway: 95, mesh: 80, fabric: 90 },
      status: score > 80 ? 'healthy' : score > 50 ? 'degraded' : 'critical',
      lastUpdated: Date.now(),
    };
  }

  public async getSystemSnapshot(): Promise<{ health: HealthScore, recentAnomalies: AnomalyReport[] }> {
    const health = await this.calculateHealthScore({});
    return { health, recentAnomalies: [] };
  }
}
