# Backend Deployment Guide: Distributed AI Platform

This guide provides a strategy for deploying the ECO backend infrastructure on free-tier providers while maintaining the distributed architecture.

## 1. Recommended Free-Tier Providers

Since the platform requires Docker support and long-running processes (non-serverless), the following providers are recommended:

### Primary Recommendation: Oracle Cloud Free Tier
- **Pros**: Most generous free tier (up to 4 ARM Ampere A1 Compute instances with 24 GB RAM). This is enough to host the entire stack (databases + services) on a single large VM using Docker Compose.
- **Cons**: Higher learning curve, account approval can be strict.

### Secondary Recommendation: Render / Railway / Fly.io
- **Render**: Great for individual services, but free tier sleeps after inactivity.
- **Railway**: Excellent DX, but limited free credits (trial).
- **Fly.io**: Great for global distribution, but requires credit card for verification and has strict resource limits on free plans.

**Strategic Advice**: For a "Distributed AI Platform" on a budget, the best approach is a **Single-Node Distributed Setup**. Use one Oracle Cloud VM to run the entire `docker-compose.yml` stack. This keeps the "distributed" logic (NATS, independent services) while eliminating inter-service networking costs and complexity.

---

## 2. Infrastructure Deployment Sequence

Deploy in this specific order to ensure dependencies are available.

### Step 1: Core Data Layer
Deploy these first as they are the foundation for all services:
1. **PostgreSQL**: Primary relational store.
2. **MongoDB**: NoSQL store.
3. **Redis**: Caching and state management.
4. **Qdrant**: Vector database for RAG/AI.
5. **ClickHouse**: High-performance analytics.

### Step 2: Event Backbone (NATS JetStream)
Deploy **NATS** with the `-js` flag.
- **JetStream** is critical for the distributed nature of the platform. It enables message persistence and "at-least-once" delivery.
- In a hosted environment, ensure port `4222` is open for service communication.

### Step 3: Observability Stack
Deploy **Jaeger**, **Prometheus**, and **Grafana**.
- These are optional for initial MVP but essential for debugging the distributed flow.

### Step 4: Backend Services
Deploy the services in the following order based on dependencies:
1. **Core Compute & AI Workers** (Python/Rust services).
2. **Internal Processors** (Queue Processor, Media Processor).
3. **Business Logic Services** (Billing, Notification, Realtime).
4. **API Gateway** (The entry point).

---

## 3. Environment Variable Mapping

When moving from `docker-compose` (internal DNS) to hosted services, replace internal hostnames (e.g., `postgres`) with the provider's assigned URLs.

| Local Hostname | Hosted Environment Variable | Example Value |
| :--- | :--- | :--- |
| `postgres` | `DATABASE_URL` | `postgresql://user:pass@host:port/db` |
| `mongodb` | `MONGO_URL` | `mongodb://user:pass@host:port/db` |
| `redis` | `REDIS_URL` | `redis://host:port` |
| `nats` | `NATS_URL` | `nats://host:4222` |
| `qdrant` | `QDRANT_URL` | `http://host:6333` |
| `clickhouse` | `CLICKHOUSE_URL` | `http://host:8123` |
| `jaeger` | `OTEL_EXPORTER_OTLP_ENDPOINT` | `http://host:4317` |

---

## 4. Maintaining "Distributed AI" Architecture on a Budget

To avoid high costs while keeping the architectural integrity:

1. **Virtual Distribution**: Instead of 10 different servers, use **Docker Networks**. This simulates a distributed environment where services communicate over TCP/HTTP, making it trivial to scale to real separate servers later.
2. **Resource Constraints**: Use Docker `deploy.resources.limits` in your compose file to prevent a single service (like ClickHouse or AI-Worker) from crashing the entire VM.
3. **NATS as the Glue**: Keep the event-driven architecture. Even on one machine, using NATS for communication prevents tight coupling and allows you to move a specific service to a different provider without rewriting the logic.
4. **Selective Observability**: If RAM is tight, disable the Observability stack (Grafana/Loki/Jaeger) and rely on standard container logs.
