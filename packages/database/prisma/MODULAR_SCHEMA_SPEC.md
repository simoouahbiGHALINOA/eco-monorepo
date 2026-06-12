# Hyperscale Global AI OS: Modular Prisma Schema & Sharding Specification

## 1. Modular Schema Architecture
To support a hyperscale environment, the monolithic `schema.prisma` is replaced by a domain-driven directory structure. This allows independent scaling of domain logic and reduces merge conflicts in large teams.

### Directory Structure: `packages/database/prisma/schema/`
```text
prisma/schema/
├── enums/
│   └── global.prisma          # Shared enums (UserRole, SubscriptionTier, etc.)
├── core/
│   ├── user.prisma            # Base User, Profile, Account
│   └── session.prisma         # Session, AuthToken
├── security/
│   ├── device.prisma          # DeviceFingerprint, TrustedDevices
│   ├── risk.prisma            # RiskScore, AnomalyDetection
│   └── audit.prisma           # AuditLogs, ZeroTrustPolicies
├── billing/
│   ├── subscription.prisma    # Subscriptions, Plans
│   ├── credit.prisma          # AI Credits, UsageQuotas
│   └── invoice.prisma         # Invoices, Payments
├── ai/
│   ├── routing.prisma         # ModelRouting, LLMConfig
│   ├── state.prisma           # AgentState, ContextWindows
│   ├── memory.prisma          # MemoryGraph, Embeddings, RAGContext
│   └── feedback.prisma       # RLFeedback, UserRatings
└── social/
    ├── graph.prisma           # SocialGraph, Follows
    ├── feed.prisma           # FeedRanking, Post, Comment
    └── interaction.prisma     # Likes, Shares, Reactions
```

---

## 2. Sharding Strategy
Given the "Global AI OS" requirement, a **Hybrid Sharding Approach** is implemented to balance latency and consistency.

### A. Sharding Key: `tenant_id` (or `user_id`)
- **Horizontal Sharding**: Data is partitioned across physical database clusters based on a `tenant_id` (for B2B) or `user_id` (for B2C).
- **Consistent Hashing**: Use consistent hashing to map IDs to shards to minimize data movement during cluster expansion.

### B. Global vs. Regional Data
| Data Type | Location | Strategy | Example |
| :--- | :--- | :--- | :--- |
| **Global** | Global Catalog | Single-Primary / Multi-Read Replica | `GlobalEnums`, `SystemConfig`, `PlanDefinitions` |
| **Regional** | Regional Shard | Localized Cluster (e.g., US-East, EU-West) | `UserProfiles`, `SessionData`, `AuditLogs` |
| **Ephemeral** | Edge Cache | Redis / Global Accelerator | `ActiveSessionTokens`, `Real-time AI State` |

### C. Cross-Shard Queries & Consistency
- **Avoid Cross-Shard Joins**: Application-level joins are mandatory. The service layer fetches IDs from the Global Catalog and then queries specific shards.
- **Distributed Transactions**: Use the **Saga Pattern** (Eventual Consistency) for cross-domain operations (e.g., deducting credits in `billing` when an AI agent is triggered in `ai`).
- **Global Unique IDs**: Use **UUID v7** (time-ordered) to ensure uniqueness across all shards without a central coordinator.

---

## 3. Performance Optimization

### A. Indexing Strategy
- **Composite Indexes**: For high-frequency queries (e.g., `userId` + `createdAt` for feed ranking).
- **Partial Indexes**: Index only "active" sessions or "high-risk" accounts to reduce index size.
- **BRIN Indexes**: Use Block Range Indexes for massive `AuditLogs` tables to optimize range scans on timestamps.

### B. Read/Write Splitting
- **Primary**: All `Write` operations and critical `Read-after-Write` operations.
- **Read Replicas**: Distributed geographically. All `GET` requests for non-critical data (e.g., Social Feed, Public Profiles) are routed to the nearest replica.

### C. Caching Layer (Redis)
- **L1 Cache (Local)**: In-memory cache for static config.
- **L2 Cache (Distributed Redis)**: 
  - **Session Store**: Store `Session` objects to avoid DB hits on every request.
  - **AI Context Window**: Cache the most recent `AgentState` and `MemoryGraph` fragments.
  - **Rate Limiting**: Track API usage per `userId` in real-time.

---

## 4. Implementation Plan

### A. Schema Generation (The "Build" Step)
Prisma does not natively support multi-file schemas in a single client without a build step.
1. **Tooling**: Use `prisma-merge` or a custom Node.js script to concatenate all `.prisma` files in the `schema/` directory.
2. **Pipeline**:
   ```bash
   # Example build command
   npx prisma-merge --input "packages/database/prisma/schema/**/*.prisma" --output "packages/database/prisma/schema.prisma"
   npx prisma generate
   ```

### B. Migration Strategy (Monolith $\rightarrow$ Modular)
1. **Phase 1: Shadowing**: Create the modular directory structure and mirror the current `schema.prisma` into these files.
2. **Phase 2: Decoupling**: 
   - Identify "Hard Links" (Foreign Keys) between domains.
   - Replace physical DB constraints with "Logical Constraints" (Application-level validation) for cross-shard tables.
3. **Phase 3: Shard Migration**:
   - Implement a **Dual-Write** period: Write to both the monolithic DB and the new sharded clusters.
   - Gradually migrate users in batches (e.g., 10% $\rightarrow$ 50% $\rightarrow$ 100%).
4. **Phase 4: Cleanup**: Remove the monolithic `schema.prisma` and decommission the old database.
