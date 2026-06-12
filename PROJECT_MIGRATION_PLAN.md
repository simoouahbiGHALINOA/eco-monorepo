# ECO Production-Grade Migration & Implementation Plan

## Executive Summary
This plan transforms ECO from a fragmented prototype with "shadow implementations" into a production-ready AI Cloud OS. The strategy focuses on establishing a stable data foundation, unifying the communication layer, and incrementally introducing high-performance Rust engines using the Strangler Pattern.

---

## Phase 1: Foundation & Connectivity
**Goal:** Establish a single source of truth for data and connectivity. Eliminate mocks and shadow implementations.

### 1. Specific Goals
- **Eliminate Shadow Memory Graph:** Replace `packages/brain/src/memory-graph.ts` with the unified `@eco/memory-graph` package.
- **Bridge the Communication Gap:** Connect `apps/web` $\rightarrow$ `apps/gateway` $\rightarrow$ `services/brain-api` $\rightarrow$ `NATS`.
- **Unified Identity:** Implement basic Multi-tenancy (TenantID propagation) to unlock RBAC and Billing.
- **Replace Frontend Mocks:** Remove hardcoded data in `apps/web` and connect to real API endpoints.

### 2. High-Priority Upgrades Mapped
- Multi-tenancy (Foundation)
- Unified Memory Graph (Core Data)
- NATS Integration (Messaging)
- Frontend $\rightarrow$ Backend Wiring (Connectivity)

### 3. Critical Path
`@eco/memory-graph` $\rightarrow$ `Multi-tenancy` $\rightarrow$ `NATS Bus` $\rightarrow$ `Gateway Connection` $\rightarrow$ `Frontend Integration`.

### 4. Implementation Sequence
1. **Data Layer Unification:**
   - Modify `packages/brain/src/` to import from `@eco/memory-graph` instead of local shadow files.
   - **Verification:** Run `bun build` to ensure TS types align across packages.
2. **Tenant Context Injection:**
   - Update `packages/auth` and `packages/database` to include `tenantId` in all queries.
   - **Verification:** Check that `SELECT` queries in `services/brain-api` include a `WHERE tenant_id = ?` clause.
3. **NATS Backbone:**
   - Initialize `packages/brain/src/event-os-bus.ts` to use a real NATS connection.
   - **Verification:** Send a test event from `services/brain-api` and consume it in `packages/brain`.
4. **API Gateway Wiring:**
   - Configure `apps/gateway` to route requests to `services/brain-api`.
   - **Verification:** Curl requests to gateway should return actual data from the brain-api.

### 5. Stability Guardrail
**Guardrail:** No changes to the public REST/GraphQL API schema until the end of Phase 1. Focus strictly on the plumbing.

### 6. Verification Steps
- **Build:** `bun run build` (Zero errors).
- **Lint:** `bun run lint` (No critical warnings).
- **Integration:** End-to-end test: Web UI $\rightarrow$ Gateway $\rightarrow$ Brain API $\rightarrow$ Database.

---

## Phase 2: Performance & Rust Engines
**Goal:** Transition computationally expensive tasks from TypeScript to Rust for production-grade performance.

### 1. Specific Goals
- **Rust Brain Engine:** Replace the TS-based `workflow-compiler` and `execution-dag-builder` with Rust WASM/Native modules.
- **High-Speed Vector Search:** Migrate `packages/memory-graph/vector` to a Rust-powered index.
- **Parallel Universes Optimization:** Implement the `world-state-engine` in Rust to handle high-concurrency state transitions.

### 2. High-Priority Upgrades Mapped
- Rust Migration (Performance)
- Spatial Intelligence Optimization (Compute)
- Advanced Memory Retrieval (Latency)

### 3. Critical Path
`WASM Bridge Definition` $\rightarrow$ `Rust Vector Index` $\rightarrow$ `Rust DAG Compiler` $\rightarrow$ `World State Engine`.

### 4. Implementation Sequence
1. **Strangler Pattern Setup:**
   - Create Rust crates in `infra/rust-engines/`.
   - Implement a TypeScript wrapper in `packages/brain/src/sandbox/wasm-sandbox.ts`.
2. **Vector Index Migration:**
   - Replace TS search logic in `@eco/memory-graph` with a call to the Rust vector engine.
   - **Verification:** Benchmarking TS vs Rust search latency (expect $>10x$ improvement).
3. **DAG Compiler Swap:**
   - Port `execution-dag-builder.ts` logic to Rust. Keep the TS version as a fallback.
   - **Verification:** Compare output DAGs of TS vs Rust to ensure identical execution logic.

### 5. Stability Guardrail
**Guardrail:** Rust engines must be deployed as "shadow" modules (running in parallel with TS) and compared via checksums before taking over primary traffic.

### 6. Verification Steps
- **WASM Validation:** Ensure `.wasm` binaries are correctly loaded by the Node/Bun runtime.
- **Performance Regression:** Run `bench-suite` to ensure no performance degradation.
- **TS Types:** Ensure Rust-generated types (via `ts-rs` or `wasm-bindgen`) match the TS interfaces.

---

## Phase 3: Enterprise Readiness
**Goal:** Finalize the "Cloud OS" aspects—billing, advanced security, and scalable multi-tenancy.

### 1. Specific Goals
- **Monetization Layer:** Implement `packages/payments` integrated with the Multi-tenancy foundation.
- **Fine-Grained RBAC:** Move from basic tenant isolation to role-based access control across all `apps/`.
- **Observability Suite:** Deploy the `observability-layer.ts` to monitor cross-service NATS traffic.
- **Production Hardening:** Finalize `security-layer.ts` with encrypted secrets and audit logs.

### 2. High-Priority Upgrades Mapped
- Billing/Payments (Monetization)
- RBAC (Security)
- Global Observability (Operations)

### 3. Critical Path
`RBAC Logic` $\rightarrow$ `Billing Tiers` $\rightarrow$ `Payment Gateway` $\rightarrow$ `Global Observability`.

### 4. Implementation Sequence
1. **RBAC implementation:**
   - Update `packages/auth` to support Roles (Admin, Editor, Viewer).
   - Apply `@Authorize(role)` decorators to `services/brain-api` endpoints.
2. **Billing Integration:**
   - Connect `packages/payments` to the `tenantId` established in Phase 1.
   - Implement usage quotas based on NATS event counts.
3. **Observability Rollout:**
   - Instrument all NATS messages with `traceId` and `spanId`.
   - Connect `apps/analytics` to the observability stream.

### 5. Stability Guardrail
**Guardrail:** No changes to the core Rust engines from Phase 2. This phase is strictly about the "wrapper" and business logic.

### 6. Verification Steps
- **Security Audit:** Simulate unauthorized access to tenant data (Must be blocked).
- **Billing Test:** Verify that exceeding a quota triggers a "Payment Required" response.
- **Load Test:** Scale to 100+ simulated tenants to verify multi-tenancy stability.