import { createClient } from '@clickhouse/client';
import { connect, JSONCodec } from 'nats';
import { z } from 'zod';
import path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const CLICKHOUSE_HOST = process.env.CLICKHOUSE_HOST || 'http://localhost:8123';
const NATS_URL = process.env.NATS_URL || 'nats://localhost:4222';

const client = createClient({
  url: CLICKHOUSE_HOST,
  username: 'default',
  password: '',
  database: 'eco_analytics',
});

const jc = JSONCodec();
let clickhouseAvailable = false;

async function checkClickHouseAvailability() {
  try {
    const healthUrl = new URL('/ping', CLICKHOUSE_HOST).toString();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(healthUrl, { signal: controller.signal });
    clearTimeout(timeout);
    
    clickhouseAvailable = response.ok;
    return clickhouseAvailable;
  } catch (error) {
    clickhouseAvailable = false;
    return false;
  }
}

async function waitForClickHouse(retries = 10, delayMs = 3000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    if (await checkClickHouseAvailability()) {
      console.log(`[Ingest] ClickHouse is available at ${CLICKHOUSE_HOST}`);
      return true;
    }

    console.warn(`[Ingest] ClickHouse unavailable at ${CLICKHOUSE_HOST}, retrying (${attempt}/${retries})...`);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  console.warn(`[Ingest] ClickHouse still unavailable after ${retries} retries. Ingestion will continue, but records may fail until ClickHouse comes online.`);
  return false;
}

// --- Schemas aligned with init-db.sql ---

const TelemetryEventSchema = z.object({
  event_id: z.string().uuid(),
  trace_id: z.string(),
  span_id: z.string(),
  tenant_id: z.string(),
  user_id: z.string(),
  event_type: z.string(),
  level: z.enum(['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL']),
  message: z.string(),
  payload: z.string(),
  timestamp: z.string().datetime(),
});

const UsageMetricSchema = z.object({
  request_id: z.string().uuid(),
  trace_id: z.string(),
  tenant_id: z.string(),
  user_id: z.string(),
  model_name: z.string(),
  prompt_tokens: z.number().int(),
  completion_tokens: z.number().int(),
  total_tokens: z.number().int(),
  api_endpoint: z.string(),
  duration_ms: z.number(),
  timestamp: z.string().datetime(),
});

const AgentActivitySchema = z.object({
  activity_id: z.string().uuid(),
  trace_id: z.string(),
  tenant_id: z.string(),
  agent_id: z.string(),
  coalition_id: z.string(),
  action_type: z.string(),
  goal: z.string(),
  outcome: z.string(),
  decision_metadata: z.string(),
  timestamp: z.string().datetime(),
});

// Batching buffers
const buffers: Record<string, any[]> = {
  telemetry_events: [] as any[],
  usage_metrics: [] as any[],
  agent_activity: [] as any[],
};

const BATCH_SIZE = 1000;
const FLUSH_INTERVAL = 5000; // 5 seconds

async function flushBatch(table: string, data: any[]) {
  if (data.length === 0) return;
  if (!clickhouseAvailable) {
    console.warn(`[Ingest] Skipping flush for ${table} because ClickHouse is unavailable.`);
    return;
  }

  console.log(`[Ingest] Flushing ${data.length} records to ${table}...`);
  try {
    await client.insert({
      table,
      values: data,
      format: 'JSONEachRow',
    });
  } catch (err) {
    console.error(`[Ingest] Error inserting into ${table}:`, err);
    clickhouseAvailable = false;
  }
}

async function main() {
  const nc = await connect({ servers: NATS_URL });
  console.log('Connected to NATS for Analytics Ingestion');
  await waitForClickHouse();
  setInterval(checkClickHouseAvailability, 10000);

  const sub = nc.subscribe('telemetry.*');
  
  (async () => {
    for await (const m of sub) {
      const subject = m.subject;
      const data = jc.decode(m.data);

      if (subject === 'telemetry.events') {
        const parsed = TelemetryEventSchema.safeParse(data);
        if (parsed.success) buffers.telemetry_events.push(parsed.data);
        else console.error('[Ingest] Invalid telemetry event:', parsed.error);
      } else if (subject === 'telemetry.usage') {
        const parsed = UsageMetricSchema.safeParse(data);
        if (parsed.success) buffers.usage_metrics.push(parsed.data);
        else console.error('[Ingest] Invalid usage metric:', parsed.error);
      } else if (subject === 'telemetry.agent') {
        const parsed = AgentActivitySchema.safeParse(data);
        if (parsed.success) buffers.agent_activity.push(parsed.data);
        else console.error('[Ingest] Invalid agent activity:', parsed.error);
      }

      // Immediate flush if batch size reached
      for (const table in buffers) {
        if (buffers[table].length >= BATCH_SIZE) {
          const dataToFlush = [...buffers[table]];
          buffers[table] = [];
          await flushBatch(table, dataToFlush);
        }
      }
    }
  })();

  // Periodic flush
  setInterval(async () => {
    for (const table in buffers) {
      const dataToFlush = [...buffers[table]];
      buffers[table] = [];
      await flushBatch(table, dataToFlush);
    }
  }, FLUSH_INTERVAL);
}

main().catch(console.error);
