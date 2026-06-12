# DIOS Modular Prisma Architecture Design

## 1. Directory Structure (`prisma/schema/`)
To avoid the "monolithic schema" bottleneck, DIOS utilizes a domain-driven split. Each file in these directories is a `.prisma` file containing only the models relevant to that domain.

```text
prisma/
├── schema/
│   ├── enums/
│   │   └── common.prisma          # Global enums (UserRole, SystemStatus, Priority)
│   ├── core/
│   │   ├── identity.prisma        # User, Account, Email, Phone
│   │   ├── session.prisma         # Session, RefreshToken
│   │   └── device.prisma           # DeviceFingerprint, DeviceType
│   ├── security/
│   │   ├── rbac.prisma             # Role, Permission, RolePermission
│   │   ├── abac.prisma             # Policy, Attribute, Condition
│   │   ├── audit.prisma           # AuditLog, ChangeSet
│   │   └── threat.prisma          # ThreatIntel, Blocklist, RiskScore
│   ├── billing/
│   │   ├── subscription.prisma    # Plan, Subscription, BillingCycle
│   │   ├── credit.prisma           # CreditBalance, Transaction
│   │   └── invoice.prisma         # Invoice, InvoiceItem, PaymentMethod
│   ├── ai/
│   │   ├── model.prisma            # ModelMetadata, Version, Provider
│   │   ├── memory.prisma           # MemoryNode, MemoryEdge (Graph)
│   │   └── agent.prisma           # AgentState, PromptTemplate, ToolConfig
│   └── social/
│       ├── graph.prisma            # Relation, Connection, Block
│       ├── feed.prisma            # FeedItem, FeedPreference
│       └── profile.prisma         # UserProfile, SocialLink, Bio
└── main.prisma                    # Generator and Datasource config (The Entry Point)
```

## 2. Scaling and Performance Strategy

### Indexing Strategy
- **Composite Indexing**: Use composite indexes for common query patterns (e.g., `userId` + `createdAt` for feeds).
- **Covering Indexes**: Include frequently accessed columns in the index to avoid table lookups.
- **Partial Indexes**: Create indexes on specific subsets of data (e.g., `WHERE status = 'ACTIVE'`) to reduce index size.
- **BRIN Indexes**: For massive time-series data (Audit Logs), use Block Range Indexes to maintain performance without huge storage overhead.

### Read/Write Optimization
- **CQRS Pattern**: 
  - **Write Path**: Primary DB handles all mutations.
  - **Read Path**: Read Replicas handle all `GET` requests.
- **Read Replicas**: Deploy geographically distributed read replicas to reduce latency.
- **Materialized Views**: Use for complex aggregations (e.g., Billing summaries) updated asynchronously.

### Sharding Strategy (Billion-User Scale)
- **Horizontal Sharding**: Shard by `tenant_id` or `user_id` using a consistent hashing algorithm.
- **Global Tables**: Keep `enums` and `security/rbac` in a global replicated table across all shards.
- **Dynamic Routing**: Implement a database proxy layer (e.g., Vitess or Citus) to route queries to the correct shard.

### Distributed Consistency Model
- **Strong Consistency**: Used for `billing` and `security` (ACID transactions).
- **Eventual Consistency**: Used for `social` and `ai/memory` via an event bus (Kafka/RabbitMQ).
- **Saga Pattern**: Manage distributed transactions across domains (e.g., upgrading a subscription triggers AI credit updates).

### Redis Integration
- **Write-Through Caching**: Cache `Session` and `Identity` data for sub-millisecond auth checks.
- **Pub/Sub**: Use Redis for real-time event-driven updates (e.g., notifying the AI agent when a user profile changes).
- **Rate Limiting**: Implement sliding-window rate limiting at the Redis layer to protect the DB from spikes.

## 3. Schema Merging Conceptual Plan

Since Prisma does not natively support multi-file schemas in a single project without a build step, we implement a **Schema Assembly Pipeline**:

### The Pipeline Process:
1. **Source**: All `.prisma` files in `prisma/schema/**/*.prisma` are read.
2. **Merge**: A custom build script (Node.js/TypeScript) concatenates these files.
3. **Validation**: The script ensures no duplicate model names and that all cross-domain relations are valid.
4. **Output**: The final merged content is written to `prisma/schema.prisma`.
5. **Generation**: `prisma generate` is called on the final merged file.

### Implementation Logic:
```typescript
// Conceptual build script logic
const files = glob.sync('prisma/schema/**/*.prisma');
const mergedContent = files
  .map(file => fs.readFileSync(file, 'utf8'))
  .join('\n\n');

fs.writeFileSync('prisma/schema.prisma', `${mainConfig}\n${mergedContent}`);
execSync('npx prisma generate');
```

This approach allows developers to work in isolated domains while maintaining a single source of truth for the Prisma Client.
