# ⚙️ SERVICES DOCUMENTATION

<div align="center">

# 🚀 HYPERSCALE AI OS - SERVICES DIRECTORY

### ⚙️ Polyglot Microservices • Go, Rust, Python • High-Performance

<br/>

<img src="https://readme-typing-svg.herokuapp.com?font=Orbitron&weight=600&size=32&duration=3000&pause=800&color=F97316&center=true&vCenter=true&width=800&lines=Polyglot+Microservices+Architecture;High-Performance+Go+Services;Low-Latency+Rust+Compute;AI-Powered+Python+Services" />

</div>

---

## 📋 SERVICES OVERVIEW

<div align="center">

| ⚙️ Service | 🦎 Language | 🐳 Docker | 📊 Purpose |
|---|---|---|---|
| **🟢 Go Services** |
| queue-processor | Go | ✅ | Message queue processing |
| realtime-service | Go | ✅ | Real-time WebSocket handling |
| notification-service | Go | ✅ | Push/Email/SMS notifications |
| **🐍 Python Services** |
| ai-worker | Python | ✅ | AI task processing |
| rag-service | Python | ✅ | RAG pipeline & embeddings |
| search-service | Python | ✅ | Semantic search |
| media-processor | Python | ✅ | Media transcoding |
| brain-api | Python | ✅ | Brain API endpoint |
| **🦀 Rust Services** |
| core-compute | Rust | ✅ | High-performance compute |
| **💰 Billing** |
| billing-service | TypeScript | ✅ | Payment processing |
| **🌐 Gateway** |
| gateway | Go | ✅ | API Gateway |
| **🧠 Brain API** |
| brain-api | Python | ✅ | AI orchestration |

</div>

---

# 🦬 GO SERVICES

<div align="center>

<img src="https://skillicons.dev/icons?i=go" width="60"/>

## High-Performance Go Microservices

</div>

---

## 🚀 Queue Processor

<div align="center>

```text
services/go-services/queue-processor/
├── src/
│   ├── main.go                  # Entry point
│   ├── processor.go             # Queue processor
│   ├── worker.go                # Worker implementation
│   └── config.go                # Configuration
├── Dockerfile
├── go.mod
├── go.sum
└── README.md
```

</div>

| 📋 Property | ⚡ Value |
|---|---|
| **Name** | queue-processor |
| **Language** | Go |
| **Port** | 8080 |
| **Image** | eco-queue-processor |
| **Dependencies** | NATS, OpenTelemetry |

### 🎯 Features
- Async message processing
- Dead letter queue handling
- Retry with exponential backoff
- Distributed worker pool
- Metrics collection

### 📖 Configuration

```yaml
# Environment Variables
NATS_URL: nats://nats:4222
OTEL_EXPORTER_OTLP_ENDPOINT: http://jaeger:4317
LOG_LEVEL: info
WORKER_POOL_SIZE: 10
```

---

## 🔄 Realtime Service

<div align="center>

```text
services/go-services/realtime-service/
├── src/
│   ├── main.go                  # Entry point
│   ├── server.go                # WebSocket server
│   ├── room.go                  # Room management
│   ├── handler.go               # Message handlers
│   └── config.go                # Configuration
├── Dockerfile
├── go.mod
├── go.sum
└── README.md
```

</div>

| 📋 Property | ⚡ Value |
|---|---|
| **Name** | realtime-service |
| **Language** | Go |
| **Port** | 8081 |
| **Image** | eco-realtime-service |
| **Dependencies** | WebSockets, NATS |

### 🎯 Features
- WebSocket connections management
- Room-based broadcasting
- Presence detection
- Real-time messaging
- Connection pooling

### 📖 Configuration

```yaml
# Environment Variables
PORT: 8081
MAX_CONNECTIONS: 10000
HEARTBEAT_INTERVAL: 30s
ROOM_MAX_SIZE: 1000
```

---

## 🔔 Notification Service

<div align="center>

```text
services/go-services/notification-service/
├── src/
│   ├── main.go                  # Entry point
│   ├── sender.go                # Notification sender
│   ├── providers/               # Provider implementations
│   │   ├── email.go             # Email provider
│   │   ├── push.go              # Push provider
│   │   └── sms.go               # SMS provider
│   └── queue.go                 # Queue consumer
├── Dockerfile
├── go.mod
├── go.sum
└── README.md
```

</div>

| 📋 Property | ⚡ Value |
|---|---|
| **Name** | notification-service |
| **Language** | Go |
| **Port** | 8082 |
| **Image** | eco-notification-service |
| **Dependencies** | NATS, SMTP, APNs, FCM |

### 🎯 Features
- Multi-channel notifications (Email, Push, SMS)
- Template rendering
- Delivery tracking
- Rate limiting
- Unsubscribe handling

---

# 🦀 RUST SERVICES

<div align="center>

<img src="https://skillicons.dev/icons?i=rust" width="60"/>

## Zero-Cost Abstraction Rust Services

</div>

---

## ⚡ Core Compute

<div align="center>

```text
services/rust-services/core-compute/
├── src/
│   ├── main.rs                  # Entry point
│   ├── compute.rs               # Compute engine
│   ├── scheduler.rs             # Task scheduler
│   └── worker.rs                # Worker implementation
├── Cargo.toml
├── Dockerfile
└── README.md
```

</div>

| 📋 Property | ⚡ Value |
|---|---|
| **Name** | core-compute |
| **Language** | Rust |
| **Image** | eco-core-compute |
| **Dependencies** | Tokio, gRPC |

### 🎯 Features
- High-performance compute tasks
- Low-latency execution
- Memory-safe operations
- CPU-intensive workloads
- Parallel processing

---

# 🐍 PYTHON SERVICES

<div align="center>

<img src="https://skillicons.dev/icons?i=python" width="60"/>

## AI-Powered Python Microservices

</div>

---

## 🤖 AI Worker

<div align="center>

```text
services/python-services/ai-worker/
├── src/
│   ├── main.py                  # Entry point
│   ├── worker.py                # AI worker
│   ├── tasks/
│   │   ├── inference.py         # Model inference
│   │   ├── training.py          # Training tasks
│   │   └── evaluation.py       # Evaluation tasks
│   ├── models/
│   │   └── [model loading]
│   └── config.py                # Configuration
├── Dockerfile
├── requirements.txt
├── pyproject.toml
└── README.md
```

</div>

| 📋 Property | ⚡ Value |
|---|---|
| **Name** | ai-worker |
| **Language** | Python 3.11+ |
| **Port** | 8000 |
| **Image** | eco-ai-worker |
| **Framework** | FastAPI |
| **Dependencies** | PyTorch, Transformers, OpenAI |

### 🎯 Features
- LLM inference processing
- Batch job execution
- Model loading & caching
- GPU allocation
- Queue integration

### 📖 Configuration

```yaml
# Environment Variables
OTEL_EXPORTER_OTLP_ENDPOINT: http://jaeger:4317
QDRANT_URL: http://qdrant:6333
REDIS_URL: redis://redis:6379
OPENAI_API_KEY: ${OPENAI_API_KEY}
MODEL_CACHE_DIR: /models
```

---

## 📚 RAG Service

<div align="center>

```text
services/python-services/rag-service/
├── src/
│   ├── main.py                  # Entry point
│   ├── embedding.py             # Embedding generation
│   ├── retrieval.py              # Document retrieval
│   ├── pipeline.py              # RAG pipeline
│   └── chunker.py               # Document chunking
├── Dockerfile
├── requirements.txt
├── pyproject.toml
└── README.md
```

</div>

| 📋 Property | ⚡ Value |
|---|---|
| **Name** | rag-service |
| **Language** | Python 3.11+ |
| **Port** | 8003 |
| **Image** | eco-rag-service |
| **Framework** | FastAPI |
| **Dependencies** | Qdrant, LangChain, SentenceTransformers |

### 🎯 Features
- Document embedding generation
- Vector storage & retrieval
- Chunking strategies
- Hybrid search (dense + sparse)
- Relevance scoring

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/ingest` | Ingest documents |
| POST | `/search` | Semantic search |
| POST | `/generate` | RAG generation |
| GET | `/health` | Health check |

---

## 🔍 Search Service

<div align="center>

```text
services/python-services/search-service/
├── src/
│   ├── main.py                  # Entry point
│   ├── indexer.py               # Document indexer
│   ├── searcher.py              # Search engine
│   ├── ranker.py                # Result ranker
│   └── suggester.py             # Autocomplete
├── Dockerfile
├── requirements.txt
├── pyproject.toml
└── README.md
```

</div>

| 📋 Property | ⚡ Value |
|---|---|
| **Name** | search-service |
| **Language** | Python 3.11+ |
| **Port** | 8002 |
| **Image** | eco-search-service |
| **Framework** | FastAPI |
| **Dependencies** | Qdrant, Elasticsearch |

### 🎯 Features
- Full-text search
- Semantic search (Qdrant)
- Result ranking & boosting
- Autocomplete suggestions
- Faceted search

---

## 🎬 Media Processor

<div align="center>

```text
services/python-services/media-processor/
├── src/
│   ├── main.py                  # Entry point
│   ├── transcoder.py            # Video transcoding
│   ├── thumbnail.py             # Thumbnail generation
│   ├── analyzer.py              # Media analysis
│   └── pipeline.py              # Processing pipeline
├── Dockerfile
├── requirements.txt
├── pyproject.toml
└── README.md
```

</div>

| 📋 Property | ⚡ Value |
|---|---|
| **Name** | media-processor |
| **Language** | Python 3.11+ |
| **Port** | 8001 |
| **Image** | eco-media-processor |
| **Framework** | FastAPI |
| **Dependencies** | FFmpeg, OpenCV, Pillow |

### 🎯 Features
- Video transcoding (H.264, H.265, VP9)
- Audio extraction
- Thumbnail generation
- Frame extraction
- Content moderation

---

## 🧠 Brain API

<div align="center>

```text
services/brain-api/
├── src/
│   ├── main.py                  # Entry point
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── chat.py              # Chat endpoints
│   │   ├── models.py            # Model management
│   │   └── agents.py            # Agent endpoints
│   ├── services/
│   │   ├── __init__.py
│   │   ├── brain.py             # Brain service
│   │   ├── model_router.py      # Model routing
│   │   └── memory.py            # Memory management
│   └── config.py                # Configuration
├── Dockerfile
├── requirements.txt
├── pyproject.toml
└── README.md
```

</div>

| 📋 Property | ⚡ Value |
|---|---|
| **Name** | brain-api |
| **Language** | Python 3.11+ |
| **Image** | eco-brain-api |
| **Framework** | FastAPI |

### 🎯 Features
- AI orchestration endpoints
- Model routing
- Context management
- Agent lifecycle
- Memory graph integration

---

# 💰 BILLING SERVICE

<div align="center>

<img src="https://skillicons.dev/icons?i=stripe" width="60"/>

## Payment Processing Service

</div>

<div align="center>

```text
services/billing-service/
├── src/
│   ├── main.ts                  # Entry point
│   ├── routes/
│   │   ├── subscriptions.ts      # Subscription endpoints
│   │   ├── invoices.ts          # Invoice management
│   │   └── webhooks.ts          # Stripe webhooks
│   ├── services/
│   │   ├── stripe.ts            # Stripe integration
│   │   ├── billing.ts           # Billing logic
│   │   └── pricing.ts           # Pricing engine
│   └── utils/
│       └── [helpers]
├── Dockerfile
├── package.json
└── README.md
```

</div>

| 📋 Property | ⚡ Value |
|---|---|
| **Name** | billing-service |
| **Language** | TypeScript |
| **Port** | 8085 (container) / 8080 (internal) |
| **Image** | eco-billing-service |
| **Dependencies** | Stripe SDK, Prisma |

### 🎯 Features
- Subscription management
- Invoice generation
- Payment processing (Stripe)
- Webhook handling
- Usage-based billing

### Environment Variables

```yaml
STRIPE_SECRET_KEY: ${STRIPE_SECRET_KEY}
STRIPE_WEBHOOK_SECRET: ${STRIPE_WEBHOOK_SECRET}
DATABASE_URL: postgresql://postgres:postgres@postgres:5432/eco_db
CLIENT_URL: http://localhost:3000
```

---

# 🌐 API GATEWAY

<div align="center>

<img src="https://skillicons.dev/icons?i=nginx" width="60"/>

## NGINX-Based API Gateway

</div>

<div align="center>

```text
services/gateway/
├── nginx.conf                   # NGINX configuration
├── Dockerfile
├── ssl/                         # SSL certificates
│   ├── cert.pem
│   └── key.pem
└── README.md
```

</div>

| 📋 Property | ⚡ Value |
|---|---|
| **Name** | gateway |
| **Type** | NGINX Reverse Proxy |
| **Port** | 80 (HTTP), 443 (HTTPS) |
| **Image** | eco-gateway |
| **Dependencies** | OpenResty (optional) |

### 🎯 Features
- Reverse proxy routing
- SSL/TLS termination
- Rate limiting
- Load balancing
- Request/Response transformation

---

# 🏗️ SERVICE ARCHITECTURE

<div align="center">

```mermaid
graph TD
    USER["👤 User"]
    CDN["⚡ CDN"]
    GATEWAY["🌐 API Gateway"]
    
    SUB1["🟢 Go Services"]
    QP["📬 Queue Processor"]
    RT["🔄 Realtime Service"]
    NS["🔔 Notification Service"]
    
    SUB2["🐍 Python Services"]
    AI["🤖 AI Worker"]
    RAG["📚 RAG Service"]
    SEARCH["🔍 Search Service"]
    MEDIA["🎬 Media Processor"]
    BRAIN["🧠 Brain API"]
    
    SUB3["🦀 Rust Services"]
    CC["⚡ Core Compute"]
    
    SUB4["💰 Business Services"]
    BILL["💰 Billing"]
    
    DB["💾 PostgreSQL"]
    REDIS["⚡ Redis"]
    QDRANT["🔮 Qdrant"]
    NATS["📡 NATS"]
    
    USER --> CDN
    CDN --> GATEWAY
    
    GATEWAY --> SUB1
    GATEWAY --> SUB2
    GATEWAY --> SUB3
    GATEWAY --> SUB4
    
    SUB1 --> NATS
    SUB2 --> QDRANT
    SUB2 --> REDIS
    SUB4 --> DB
    
    SUB1 -.-> DB
    SUB2 -.-> DB
```

</div>

---

# 🔄 INTER-SERVICE COMMUNICATION

<div align="center>

| Pattern | Protocol | Services |
|---|---|---|
| **Sync** | HTTP/gRPC | API Gateway → All Services |
| **Async** | NATS JetStream | All Services → Event Bus |
| **Pub/Sub** | Redis Pub/Sub | Real-time events |
| **Streaming** | WebSockets | Realtime Service → Clients |

</div>

---

# 📊 SERVICE DEPENDENCIES

<div align="center>

| Service | Requires | Port |
|---|---|---|
| queue-processor | NATS | 8080 |
| realtime-service | NATS, Redis | 8081 |
| notification-service | NATS | 8082 |
| ai-worker | Qdrant, Redis | 8000 |
| rag-service | Qdrant, Redis | 8003 |
| search-service | Qdrant | 8002 |
| media-processor | Storage | 8001 |
| billing-service | PostgreSQL | 8085 |
| gateway | All services | 80 |

</div>

---

# 🚀 DEPLOYING SERVICES

<div align="center>

```bash
# Build all services with Docker
docker compose build

# Build specific service
docker compose build ai-worker
docker compose build queue-processor

# Run all services
docker compose up -d

# Run specific service
docker compose up -d ai-worker

# View logs
docker compose logs -f ai-worker

# Scale service
docker compose up -d --scale ai-worker=3
```

</div>

---

# 🔧 SERVICE CONFIGURATION

<div align="center>

```yaml
# docker-compose.yml service example
ai-worker:
  build: ./services/python-services/ai-worker
  container_name: eco-ai-worker
  ports:
    - "8000:8000"
  environment:
    - OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4317
    - QDRANT_URL=http://qdrant:6333
    - REDIS_URL=redis://redis:6379
  networks:
    - eco-network
  depends_on:
    - qdrant
    - redis
    - jaeger
```

</div>

---

# 📈 MONITORING SERVICES

<div align="center>

| Service | Metrics | Port |
|---|---|---|
| ai-worker | Prometheus | 9090 |
| queue-processor | Prometheus | 9091 |
| realtime-service | Prometheus | 9092 |
| search-service | Prometheus | 9093 |
| gateway | Prometheus | 9094 |

</div>

---

# 🧪 LOCAL DEVELOPMENT

<div align="center>

```bash
# Run Go services locally
cd services/go-services/queue-processor
go run src/main.go

# Run Python services locally
cd services/python-services/ai-worker
python -m uvicorn src.main:app --reload --port 8000

# Run Rust services locally
cd services/rust-services/core-compute
cargo run

# Run billing service locally
cd services/billing-service
bun run dev
```

</div>

---

# 🔒 SERVICE SECURITY

<div align="center>

| Security Layer | Implementation |
|---|---|
| **Network** | Internal network isolation |
| **Authentication** | mTLS between services |
| **Authorization** | RBAC policies |
| **Encryption** | TLS 1.3 for all traffic |
| **Secrets** | Environment variables |

</div>

---

<div align="center>

## 🏆 SERVICES DIRECTORY COMPLETE

### Polyglot Microservices • Go, Rust, Python • Cloud-Native

</div>