CREATE DATABASE IF NOT EXISTS eco_analytics;

USE eco_analytics;

-- 1. Telemetry Events: High-volume system logs, trace IDs, and request metrics.
CREATE TABLE IF NOT EXISTS telemetry_events (
    event_id UUID,
    trace_id String,
    span_id String,
    tenant_id String,
    user_id String,
    event_type String,
    level Enum8('DEBUG' = 1, 'INFO' = 2, 'WARN' = 3, 'ERROR' = 4, 'FATAL' = 5),
    message String,
    payload String,
    timestamp DateTime64(3, 'UTC')
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (tenant_id, event_type, timestamp);

-- 2. Usage Metrics: Track token usage, API calls, and resource consumption.
CREATE TABLE IF NOT EXISTS usage_metrics (
    request_id UUID,
    trace_id String,
    tenant_id String,
    user_id String,
    model_name String,
    prompt_tokens UInt32,
    completion_tokens UInt32,
    total_tokens UInt32,
    api_endpoint String,
    duration_ms Float64,
    timestamp DateTime64(3, 'UTC')
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (tenant_id, timestamp);

-- 3. Agent Activity: Log agent goals, coalition formations, and decision outcomes.
CREATE TABLE IF NOT EXISTS agent_activity (
    activity_id UUID,
    trace_id String,
    tenant_id String,
    agent_id String,
    coalition_id String,
    action_type String,
    goal String,
    outcome String,
    decision_metadata String,
    timestamp DateTime64(3, 'UTC')
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (tenant_id, agent_id, timestamp);
