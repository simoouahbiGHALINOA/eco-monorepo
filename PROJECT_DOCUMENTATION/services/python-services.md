# 🐍 PYTHON AI SERVICES - DETAILED DOCUMENTATION

<div align="center">

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)
![LangChain](https://img.shields.io/badge/LangChain-412991?style=for-the-badge&logo=data&logoColor=white)

# 🤖 AI-POWERED PYTHON MICROSERVICES

### 🚀 AI Worker • RAG Service • Search Service • Media Processor

<br/>

<img src="https://readme-typing-svg.herokuapp.com?font=Orbitron&weight=600&size=28&duration=3000&pause=800&color=22D3EE&center=true&vCenter=true&width=800&lines=AI+Inference+Pipeline;Vector+Embedding+Engine;Semantic+Search;Media+Processing" />

</div>

---

## 📑 TABLE OF CONTENTS

1. [Overview](#overview)
2. [AI Worker Service](#ai-worker-service)
3. [RAG Service](#rag-service)
4. [Search Service](#search-service)
5. [Media Processor](#media-processor)
6. [Common Patterns](#common-patterns)
7. [Deployment](#deployment)

---

## 1. 🔍 OVERVIEW

<div align="center">

| 📋 Service | Port | Framework | Purpose |
|---|---|---|---|
| **ai-worker** | 8000 | FastAPI + PyTorch | AI inference & task processing |
| **rag-service** | 8003 | FastAPI + LangChain | RAG pipeline & embeddings |
| **search-service** | 8002 | FastAPI + Qdrant | Semantic search |
| **media-processor** | 8001 | FastAPI + FFmpeg | Media transcoding |

</div>

### Services Architecture

```mermaid
graph TD
    REQUEST["📝 Request"] --> AI["🤖 AI Worker"]
    AI --> QDRANT["🔮 Qdrant"]
    AI --> REDIS["⚡ Redis"]
    
    RAG["📚 RAG Service"] --> QDRANT
    RAG --> EMBEDDING["📊 Embedding Model"]
    
    SEARCH["🔍 Search Service"] --> QDRANT
    SEARCH --> POSTGRES["💾 PostgreSQL"]
    
    MEDIA["🎬 Media Processor"] --> S3["📦 S3 Storage"]
    
    AI --> NATS["📡 NATS"]
    RAG --> NATS
    SEARCH --> NATS
```

---

## 2. 🤖 AI WORKER SERVICE

<div align="center>

### AI Worker - Core AI Processing

</div>

```text
services/python-services/ai-worker/
├── src/
│   ├── main.py                  # FastAPI application
│   ├── config.py                # Configuration
│   ├── api/
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── inference.py     # /inference endpoints
│   │   │   ├── tasks.py         # /tasks endpoints
│   │   │   └── health.py        # /health endpoints
│   │   └── deps.py             # Dependencies
│   ├── core/
│   │   ├── inference.py         # Inference engine
│   │   ├── models.py            # Model management
│   │   ├── cache.py             # Model caching
│   │   └── batch.py            # Batch processing
│   ├── tasks/
│   │   ├── base.py             # Base task
│   │   ├── inference_task.py   # Inference tasks
│   │   ├── training_task.py     # Training tasks
│   │   └── evaluation_task.py   # Evaluation tasks
│   ├── models/
│   │   ├── openai_model.py     # OpenAI integration
│   │   ├── anthropic_model.py   # Anthropic integration
│   │   ├── local_model.py       # Ollama integration
│   │   └── router.py           # Model routing
│   └── utils/
│       ├── logger.py
│       ├── metrics.py
│       └── tracing.py
├── Dockerfile
├── requirements.txt
├── pyproject.toml
└── README.md
```

### Main Application

```python
# src/main.py
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from api.routes import inference, tasks, health
from core.models import ModelManager
from config import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global model manager
model_manager: ModelManager = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifecycle"""
    global model_manager
    
    logger.info("Starting AI Worker service...")
    
    # Initialize model manager
    model_manager = ModelManager()
    await model_manager.initialize()
    
    logger.info(f"Loaded models: {list(model_manager.models.keys())}")
    
    yield
    
    # Cleanup
    logger.info("Shutting down AI Worker service...")
    await model_manager.shutdown()


app = FastAPI(
    title="AI Worker Service",
    description="High-performance AI inference and task processing",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(inference.router, prefix="/api/v1")
app.include_router(tasks.router, prefix="/api/v1")
app.include_router(health.router)


@app.get("/")
async def root():
    return {
        "service": "ai-worker",
        "version": "1.0.0",
        "status": "running"
    }


# Export model manager for use in routes
@app.middleware("http")
async def add_model_manager(request: Request, call_next):
    request.state.model_manager = model_manager
    return await call_next(request)
```

### Inference Routes

```python
# src/api/routes/inference.py
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
import time

from core.models import ModelManager
from api.deps import get_model_manager

router = APIRouter()


class InferenceRequest(BaseModel):
    """Inference request model"""
    model: str = Field(..., description="Model to use (gpt-4, claude-3, etc.)")
    prompt: str = Field(..., description="Input prompt")
    system: Optional[str] = Field(None, description="System prompt")
    
    # Generation parameters
    temperature: float = Field(0.7, ge=0, le=2)
    max_tokens: int = Field(4096, ge=1, le=32000)
    top_p: float = Field(1.0, ge=0, le=1)
    frequency_penalty: float = Field(0.0, ge=-2, le=2)
    presence_penalty: float = Field(0.0, ge=-2, le=2)
    stop: Optional[List[str]] = None
    
    # Streaming
    stream: bool = Field(False, description="Enable streaming response")


class InferenceResponse(BaseModel):
    """Inference response model"""
    content: str
    model: str
    usage: Dict[str, int]
    latency_ms: int
    finish_reason: str


class StreamChunk(BaseModel):
    """Streaming chunk model"""
    content: str
    done: bool


@router.post("/inference", response_model=InferenceResponse)
async def inference(
    request: Request,
    body: InferenceRequest,
    model_manager: ModelManager = Depends(get_model_manager)
):
    """Process AI inference request"""
    start_time = time.time()
    
    try:
        # Route to appropriate model
        model = await model_manager.get_model(body.model)
        
        # Prepare messages
        messages = []
        if body.system:
            messages.append({"role": "system", "content": body.system})
        messages.append({"role": "user", "content": body.prompt})
        
        # Run inference
        response = await model.generate(
            messages=messages,
            temperature=body.temperature,
            max_tokens=body.max_tokens,
            top_p=body.top_p,
            frequency_penalty=body.frequency_penalty,
            presence_penalty=body.presence_penalty,
            stop=body.stop,
        )
        
        latency = int((time.time() - start_time) * 1000)
        
        return InferenceResponse(
            content=response["content"],
            model=body.model,
            usage=response.get("usage", {}),
            latency_ms=latency,
            finish_reason=response.get("finish_reason", "stop")
        )
        
    except Exception as e:
        logger.error(f"Inference error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/inference/stream")
async def inference_stream(
    request: Request,
    body: InferenceRequest,
    model_manager: ModelManager = Depends(get_model_manager)
):
    """Stream AI inference response"""
    model = await model_manager.get_model(body.model)
    
    messages = []
    if body.system:
        messages.append({"role": "system", "content": body.system})
    messages.append({"role": "user", "content": body.prompt})
    
    # Yield streaming response
    async for chunk in model.generate_stream(
        messages=messages,
        temperature=body.temperature,
        max_tokens=body.max_tokens,
    ):
        yield f"data: {chunk}\n\n"
    
    yield "data: [DONE]\n\n"
```

### Model Manager

```python
# src/core/models.py
import asyncio
from typing import Dict, Optional, List
from abc import ABC, abstractmethod
import logging

logger = logging.getLogger(__name__)


class BaseModel(ABC):
    """Base class for AI models"""
    
    @abstractmethod
    async def generate(self, messages: List[Dict], **kwargs) -> Dict:
        pass
    
    @abstractmethod
    async def generate_stream(self, messages: List[Dict], **kwargs):
        pass
    
    @abstractmethod
    async def embed(self, texts: List[str]) -> List[List[float]]:
        pass


class OpenAIModel(BaseModel):
    """OpenAI model implementation"""
    
    def __init__(self, model_id: str, api_key: str):
        self.model_id = model_id
        self.api_key = api_key
        self.client = openai.AsyncOpenAI(api_key=api_key)
    
    async def generate(self, messages: List[Dict], **kwargs) -> Dict:
        response = await self.client.chat.completions.create(
            model=self.model_id,
            messages=messages,
            temperature=kwargs.get("temperature", 0.7),
            max_tokens=kwargs.get("max_tokens", 4096),
            top_p=kwargs.get("top_p", 1.0),
            frequency_penalty=kwargs.get("frequency_penalty", 0),
            presence_penalty=kwargs.get("presence_penalty", 0),
            stop=kwargs.get("stop"),
            stream=False,
        )
        
        return {
            "content": response.choices[0].message.content,
            "usage": {
                "prompt_tokens": response.usage.prompt_tokens,
                "completion_tokens": response.usage.completion_tokens,
                "total_tokens": response.usage.total_tokens,
            },
            "finish_reason": response.choices[0].finish_reason,
        }
    
    async def generate_stream(self, messages: List[Dict], **kwargs):
        stream = await self.client.chat.completions.create(
            model=self.model_id,
            messages=messages,
            temperature=kwargs.get("temperature", 0.7),
            max_tokens=kwargs.get("max_tokens", 4096),
            stream=True,
        )
        
        async for chunk in stream:
            if chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content
    
    async def embed(self, texts: List[str]) -> List[List[float]]:
        response = await self.client.embeddings.create(
            model="text-embedding-3-small",
            input=texts
        )
        return [item.embedding for item in response.data]


class LocalModel(BaseModel):
    """Ollama local model implementation"""
    
    def __init__(self, model_id: str, endpoint: str = "http://localhost:11434"):
        self.model_id = model_id
        self.endpoint = endpoint
        self.base_url = f"{endpoint}/api"
    
    async def generate(self, messages: List[Dict], **kwargs) -> Dict:
        async with aiohttp.ClientSession() as session:
            # Format messages for Ollama
            prompt = self._format_messages(messages)
            
            async with session.post(
                f"{self.base_url}/generate",
                json={
                    "model": self.model_id,
                    "prompt": prompt,
                    "temperature": kwargs.get("temperature", 0.7),
                    "options": {
                        "num_predict": kwargs.get("max_tokens", 4096),
                    },
                    "stream": False,
                }
            ) as resp:
                result = await resp.json()
                
                return {
                    "content": result.get("response", ""),
                    "usage": {
                        "prompt_tokens": result.get("prompt_eval_count", 0),
                        "completion_tokens": result.get("eval_count", 0),
                        "total_tokens": result.get("prompt_eval_count", 0) + result.get("eval_count", 0),
                    },
                    "finish_reason": "stop",
                }
    
    async def generate_stream(self, messages: List[Dict], **kwargs):
        async with aiohttp.ClientSession() as session:
            prompt = self._format_messages(messages)
            
            async with session.post(
                f"{self.base_url}/generate",
                json={
                    "model": self.model_id,
                    "prompt": prompt,
                    "temperature": kwargs.get("temperature", 0.7),
                    "stream": True,
                }
            ) as resp:
                async for line in resp.content:
                    if line:
                        data = json.loads(line)
                        if data.get("response"):
                            yield data["response"]
    
    def _format_messages(self, messages: List[Dict]) -> str:
        """Convert messages to prompt format"""
        return "\n".join([f"{m['role']}: {m['content']}" for m in messages])
    
    async def embed(self, texts: List[str]) -> List[List[float]]:
        async with aiohttp.ClientSession() as session:
            embeddings = []
            for text in texts:
                async with session.post(
                    f"{self.base_url}/embeddings",
                    json={"model": self.model_id, "prompt": text}
                ) as resp:
                    result = await resp.json()
                    embeddings.append(result["embedding"])
            return embeddings


class ModelManager:
    """Manages AI models and routing"""
    
    def __init__(self):
        self.models: Dict[str, BaseModel] = {}
        self.locks: Dict[str, asyncio.Lock] = {}
    
    async def initialize(self):
        """Initialize all configured models"""
        from config import settings
        
        # Initialize OpenAI models
        if settings.openai_api_key:
            self.models["gpt-4"] = OpenAIModel("gpt-4", settings.openai_api_key)
            self.models["gpt-3.5-turbo"] = OpenAIModel("gpt-3.5-turbo", settings.openai_api_key)
        
        # Initialize local models
        for model_name, endpoint in settings.local_models.items():
            self.models[model_name] = LocalModel(model_name, endpoint)
        
        logger.info(f"Initialized {len(self.models)} models")
    
    async def get_model(self, model_name: str) -> BaseModel:
        """Get model by name, with lazy loading"""
        if model_name not in self.models:
            # Try to load on demand
            raise ValueError(f"Model {model_name} not found")
        
        return self.models[model_name]
    
    async def shutdown(self):
        """Cleanup models"""
        self.models.clear()
```

### Task Processing

```python
# src/api/routes/tasks.py
from fastapi import APIRouter, BackgroundTasks
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import asyncio

router = APIRouter()


class TaskRequest(BaseModel):
    """Task request model"""
    type: str  # "inference", "training", "evaluation"
    payload: Dict[str, Any]
    priority: str = "normal"  # "low", "normal", "high", "critical"


class TaskResponse(BaseModel):
    """Task response model"""
    task_id: str
    status: str
    created_at: float


@router.post("/tasks", response_model=TaskResponse)
async def create_task(
    task: TaskRequest,
    background_tasks: BackgroundTasks
):
    """Create a background task"""
    task_id = f"task-{uuid.uuid4()}"
    
    # Queue task for background processing
    await task_queue.enqueue({
        "id": task_id,
        "type": task.type,
        "payload": task.payload,
        "priority": task.priority,
        "created_at": time.time(),
    })
    
    return TaskResponse(
        task_id=task_id,
        status="queued",
        created_at=time.time()
    )


@router.get("/tasks/{task_id}")
async def get_task_status(task_id: str):
    """Get task status"""
    status = await task_queue.get_status(task_id)
    
    if not status:
        raise HTTPException(status_code=404, detail="Task not found")
    
    return status
```

---

## 3. 📚 RAG SERVICE

<div align="center>

### RAG Pipeline & Embeddings

</div>

```text
services/python-services/rag-service/
├── src/
│   ├── main.py                  # FastAPI application
│   ├── config.py
│   ├── api/
│   │   ├── routes/
│   │   │   ├── ingest.py        # Document ingestion
│   │   │   ├── search.py        # RAG search
│   │   │   └── generate.py      # RAG generation
│   │   └── deps.py
│   ├── pipeline/
│   │   ├── chunker.py          # Document chunking
│   │   ├── embedder.py          # Embedding generation
│   │   ├── indexer.py           # Vector indexing
│   │   └── retriever.py         # Document retrieval
│   ├── models/
│   │   ├── openai_embedder.py   # OpenAI embeddings
│   │   └── local_embedder.py    # Local embeddings
│   └── utils/
│       ├── logger.py
│       └── metrics.py
├── Dockerfile
├── requirements.txt
└── README.md
```

### RAG Pipeline Implementation

```python
# src/pipeline/rag_pipeline.py
from typing import List, Dict, Optional, Tuple
from dataclasses import dataclass
import asyncio
import logging

logger = logging.getLogger(__name__)


@dataclass
class Document:
    """Document model"""
    id: str
    content: str
    metadata: Dict[str, Any]
    embedding: Optional[List[float]] = None


@dataclass
class Chunk:
    """Document chunk model"""
    id: str
    document_id: str
    content: str
    metadata: Dict[str, Any]
    embedding: List[float]


@dataclass
class RetrievedChunk:
    """Retrieved chunk with relevance"""
    chunk: Chunk
    score: float
    distance: float


class RAGPipeline:
    """Retrieval-Augmented Generation pipeline"""
    
    def __init__(
        self,
        embedder,
        vector_store,
        chunker,
        model_manager
    ):
        self.embedder = embedder
        self.vector_store = vector_store
        self.chunker = chunker
        self.model_manager = model_manager
    
    async def ingest(
        self,
        documents: List[Dict],
        chunk_size: int = 1000,
        chunk_overlap: int = 200
    ) -> List[str]:
        """Ingest documents into the RAG system"""
        document_ids = []
        
        for doc_data in documents:
            doc_id = doc_data.get("id", str(uuid.uuid4()))
            
            # Create document
            doc = Document(
                id=doc_id,
                content=doc_data["content"],
                metadata=doc_data.get("metadata", {})
            )
            
            # Chunk document
            chunks = await self.chunker.chunk(
                doc,
                chunk_size=chunk_size,
                overlap=chunk_overlap
            )
            
            # Generate embeddings
            texts = [c.content for c in chunks]
            embeddings = await self.embedder.embed(texts)
            
            # Attach embeddings to chunks
            for chunk, embedding in zip(chunks, embeddings):
                chunk.embedding = embedding
            
            # Store in vector database
            await self.vector_store.insert(chunks)
            
            document_ids.append(doc_id)
            logger.info(f"Ingested document {doc_id} with {len(chunks)} chunks")
        
        return document_ids
    
    async def retrieve(
        self,
        query: str,
        top_k: int = 5,
        filter: Optional[Dict] = None
    ) -> List[RetrievedChunk]:
        """Retrieve relevant chunks for a query"""
        # Embed query
        query_embedding = await self.embedder.embed([query])[0]
        
        # Search vector store
        results = await self.vector_store.search(
            embedding=query_embedding,
            top_k=top_k,
            filter=filter
        )
        
        # Convert to RetrievedChunk
        return [
            RetrievedChunk(
                chunk=result["chunk"],
                score=1 - result["distance"],  # Convert distance to similarity
                distance=result["distance"]
            )
            for result in results
        ]
    
    async def generate(
        self,
        query: str,
        context_chunks: List[RetrievedChunk],
        model: str = "gpt-4",
        system_prompt: Optional[str] = None
    ) -> Dict:
        """Generate response with retrieved context"""
        # Build context from chunks
        context = "\n\n".join([
            f"[Source {i+1}] {chunk.chunk.content}"
            for i, chunk in enumerate(context_chunks)
        ])
        
        # Build messages
        system = system_prompt or (
            "You are a helpful AI assistant. Use the provided context to answer "
            "the user's question. If the context doesn't contain enough information, "
            "say so."
        )
        
        messages = [
            {"role": "system", "content": system},
            {"role": "user", "content": f"Context:\n{context}\n\nQuestion: {query}"}
        ]
        
        # Generate response
        ai_model = await self.model_manager.get_model(model)
        response = await ai_model.generate(messages)
        
        return {
            "content": response["content"],
            "sources": [
                {
                    "id": chunk.chunk.id,
                    "content": chunk.chunk.content[:200] + "...",
                    "score": chunk.score,
                    "metadata": chunk.chunk.metadata
                }
                for chunk in context_chunks
            ],
            "usage": response.get("usage", {})
        }
    
    async def query(
        self,
        query: str,
        top_k: int = 5,
        model: str = "gpt-4"
    ) -> Dict:
        """Complete RAG query: retrieve + generate"""
        # Retrieve relevant chunks
        chunks = await self.retrieve(query, top_k=top_k)
        
        if not chunks:
            return {
                "content": "No relevant documents found.",
                "sources": [],
                "usage": {}
            }
        
        # Generate response
        return await self.generate(query, chunks, model=model)


class DocumentChunker:
    """Document chunking strategies"""
    
    async def chunk(
        self,
        document: Document,
        chunk_size: int = 1000,
        overlap: int = 200,
        strategy: str = "recursive"
    ) -> List[Chunk]:
        """Chunk document according to strategy"""
        
        if strategy == "recursive":
            return await self._recursive_chunk(document, chunk_size, overlap)
        elif strategy == "semantic":
            return await self._semantic_chunk(document)
        elif strategy == "fixed":
            return await self._fixed_chunk(document, chunk_size)
        else:
            raise ValueError(f"Unknown chunking strategy: {strategy}")
    
    async def _recursive_chunk(
        self,
        document: Document,
        chunk_size: int,
        overlap: int
    ) -> List[Chunk]:
        """Recursive character splitting with overlap"""
        content = document.content
        chunks = []
        
        start = 0
        while start < len(content):
            end = start + chunk_size
            chunk_content = content[start:end]
            
            # Try to break at sentence boundary
            if end < len(content):
                last_period = chunk_content.rfind(".")
                if last_period > chunk_size * 0.5:
                    end = start + last_period + 1
            
            chunk = Chunk(
                id=str(uuid.uuid4()),
                document_id=document.id,
                content=chunk_content.strip(),
                metadata={
                    **document.metadata,
                    "chunk_start": start,
                    "chunk_end": end,
                },
                embedding=None
            )
            
            chunks.append(chunk)
            start = end - overlap
        
        return chunks
    
    async def _semantic_chunk(self, document: Document) -> List[Chunk]:
        """Semantic chunking using sentence embeddings"""
        # Split into sentences
        sentences = self._split_sentences(document.content)
        
        # Group sentences into semantic chunks
        chunks = []
        current_chunk = []
        current_length = 0
        
        for sentence in sentences:
            if current_length + len(sentence) > 1000:
                chunks.append(self._create_chunk(
                    document,
                    current_chunk,
                    {"strategy": "semantic"}
                ))
                current_chunk = []
                current_length = 0
            
            current_chunk.append(sentence)
            current_length += len(sentence)
        
        if current_chunk:
            chunks.append(self._create_chunk(document, current_chunk, {"strategy": "semantic"}))
        
        return chunks
    
    def _create_chunk(
        self,
        document: Document,
        sentences: List[str],
        metadata: Dict
    ) -> Chunk:
        return Chunk(
            id=str(uuid.uuid4()),
            document_id=document.id,
            content=" ".join(sentences),
            metadata={**document.metadata, **metadata},
            embedding=None
        )
    
    def _split_sentences(self, text: str) -> List[str]:
        """Simple sentence splitting"""
        import re
        return [s.strip() for s in re.split(r'[.!?]+', text) if s.strip()]
    
    async def _fixed_chunk(
        self,
        document: Document,
        chunk_size: int
    ) -> List[Chunk]:
        """Fixed-size chunking"""
        content = document.content
        chunks = []
        
        for i in range(0, len(content), chunk_size):
            chunks.append(Chunk(
                id=str(uuid.uuid4()),
                document_id=document.id,
                content=content[i:i + chunk_size],
                metadata={**document.metadata, "position": i},
                embedding=None
            ))
        
        return chunks
```

---

## 4. 🔍 SEARCH SERVICE

<div align="center>

### Semantic Search Implementation

</div>

```python
# src/pipeline/search_engine.py
from typing import List, Dict, Optional, Tuple
from dataclasses import dataclass
import asyncio
import logging

logger = logging.getLogger(__name__)


@dataclass
class SearchResult:
    """Search result model"""
    id: str
    content: str
    score: float
    metadata: Dict[str, Any]


class SearchService:
    """Hybrid search service combining keyword and vector search"""
    
    def __init__(
        self,
        vector_store,
        keyword_index,
        embedder,
        reranker=None
    ):
        self.vector_store = vector_store
        self.keyword_index = keyword_index
        self.embedder = embedder
        self.reranker = reranker
    
    async def search(
        self,
        query: str,
        top_k: int = 10,
        filters: Optional[Dict] = None,
        hybrid: bool = True,
        rerank: bool = True
    ) -> List[SearchResult]:
        """Perform hybrid search"""
        
        # Vector search
        query_embedding = await self.embedder.embed([query])[0]
        vector_results = await self.vector_store.search(
            embedding=query_embedding,
            top_k=top_k * 2,  # Get more for reranking
            filter=filters
        )
        
        if not hybrid:
            return self._format_results(vector_results[:top_k])
        
        # Keyword search
        keyword_results = await self.keyword_index.search(
            query=query,
            top_k=top_k * 2,
            filter=filters
        )
        
        # Combine results with Reciprocal Rank Fusion
        fused_scores = self._reciprocal_rank_fusion(
            vector_results,
            keyword_results,
            k=60  # RRF parameter
        )
        
        # Sort by fused score
        sorted_results = sorted(
            fused_scores.items(),
            key=lambda x: x[1],
            reverse=True
        )[:top_k]
        
        # Rerank if enabled
        if rerank and self.reranker:
            results = await self._rerank(query, sorted_results)
        else:
            results = [self.vector_store.get_by_id(id) for id, _ in sorted_results]
        
        return self._format_results(results)
    
    def _reciprocal_rank_fusion(
        self,
        vector_results: List[Dict],
        keyword_results: List[Dict],
        k: int = 60
    ) -> Dict[str, float]:
        """Reciprocal Rank Fusion algorithm"""
        scores = {}
        
        # Score vector results
        for i, result in enumerate(vector_results):
            doc_id = result["id"]
            score = 1 / (k + i + 1)
            scores[doc_id] = scores.get(doc_id, 0) + score
        
        # Score keyword results
        for i, result in enumerate(keyword_results):
            doc_id = result["id"]
            score = 1 / (k + i + 1)
            scores[doc_id] = scores.get(doc_id, 0) + score
        
        return scores
    
    async def _rerank(
        self,
        query: str,
        doc_ids: List[Tuple[str, float]]
    ) -> List[Dict]:
        """Rerank results using cross-encoder"""
        if not self.reranker:
            return doc_ids
        
        documents = [self.vector_store.get_by_id(id) for id, _ in doc_ids]
        
        reranked = await self.reranker.rerank(
            query=query,
            documents=documents
        )
        
        return reranked
    
    def _format_results(self, results: List[Dict]) -> List[SearchResult]:
        """Format raw results to SearchResult"""
        return [
            SearchResult(
                id=r["id"],
                content=r.get("content", ""),
                score=r.get("score", 0.0),
                metadata=r.get("metadata", {})
            )
            for r in results if r
        ]
    
    async def suggest(
        self,
        prefix: str,
        top_k: int = 5
    ) -> List[str]:
        """Autocomplete suggestions"""
        return await self.keyword_index.suggest(prefix, top_k)
```

---

## 5. 🎬 MEDIA PROCESSOR

<div align="center>

### Media Processing Service

</div>

```python
# src/services/media_processor.py
from typing import Optional, Dict
from dataclasses import dataclass
import asyncio
import subprocess
import logging

logger = logging.getLogger(__name__)


@dataclass
class MediaMetadata:
    """Media metadata model"""
    duration: float
    width: int
    height: int
    codec: str
    bitrate: int
    fps: float


@dataclass
class ProcessingJob:
    """Processing job model"""
    job_id: str
    input_path: str
    output_path: str
    status: str
    progress: float


class MediaProcessor:
    """Media processing using FFmpeg"""
    
    def __init__(self, storage_client):
        self.storage = storage_client
    
    async def extract_metadata(self, file_path: str) -> MediaMetadata:
        """Extract media metadata using ffprobe"""
        cmd = [
            "ffprobe",
            "-v", "quiet",
            "-print_format", "json",
            "-show_format",
            "-show_streams",
            file_path
        ]
        
        result = subprocess.run(cmd, capture_output=True)
        data = json.loads(result.stdout)
        
        video_stream = next(
            (s for s in data.get("streams", []) if s.get("codec_type") == "video"),
            None
        )
        
        format_info = data.get("format", {})
        
        return MediaMetadata(
            duration=float(format_info.get("duration", 0)),
            width=int(video_stream.get("width", 0)) if video_stream else 0,
            height=int(video_stream.get("height", 0)) if video_stream else 0,
            codec=video_stream.get("codec_name", "unknown") if video_stream else "unknown",
            bitrate=int(format_info.get("bit_rate", 0)),
            fps=float(eval(video_stream.get("r_frame_rate", "0/1"))) if video_stream else 0
        )
    
    async def transcode(
        self,
        input_path: str,
        output_path: str,
        settings: Dict
    ) -> ProcessingJob:
        """Transcode media with given settings"""
        job_id = f"transcode-{uuid.uuid4()}"
        
        # Build FFmpeg command
        cmd = ["ffmpeg", "-i", input_path, "-y"]
        
        # Video settings
        if "video_codec" in settings:
            cmd.extend(["-c:v", settings["video_codec"]])
        if "crf" in settings:
            cmd.extend(["-crf", str(settings["crf"])])
        if "preset" in settings:
            cmd.extend(["-preset", settings["preset"]])
        
        # Audio settings
        if "audio_codec" in settings:
            cmd.extend(["-c:a", settings["audio_codec"]])
        if "audio_bitrate" in settings:
            cmd.extend(["-b:a", settings["audio_bitrate"]])
        
        # Output
        cmd.append(output_path)
        
        # Run transcoding
        process = subprocess.Popen(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        
        # Monitor progress
        while True:
            line = process.stderr.readline()
            if not line:
                break
            
            # Parse progress (time=00:01:30.50)
            if b"time=" in line:
                # Extract time and calculate progress
                progress = self._parse_progress(line.decode())
                await self._update_job_progress(job_id, progress)
        
        return ProcessingJob(
            job_id=job_id,
            input_path=input_path,
            output_path=output_path,
            status="completed",
            progress=100
        )
    
    async def generate_thumbnail(
        self,
        video_path: str,
        timestamp: float = 0,
        size: str = "1920x1080"
    ) -> bytes:
        """Generate thumbnail from video"""
        cmd = [
            "ffmpeg",
            "-ss", str(timestamp),
            "-i", video_path,
            "-vframes", "1",
            "-s", size,
            "-f", "image2",
            "-"
        ]
        
        result = subprocess.run(cmd, capture_output=True)
        return result.stdout
    
    def _parse_progress(self, line: str) -> float:
        """Parse FFmpeg progress output"""
        import re
        match = re.search(r"time=(\d{2}):(\d{2}):(\d{2})", line)
        if match:
            h, m, s = match.groups()
            return (int(h) * 3600 + int(m) * 60 + int(s)) / 3600 * 100
        return 0
    
    async def _update_job_progress(self, job_id: str, progress: float):
        """Update job progress in storage"""
        # Implementation depends on job storage backend
        pass
```

---

## 6. 🔄 COMMON PATTERNS

<div align="center>

### Shared Patterns Across Services

</div>

```python
# src/utils/tracing.py - OpenTelemetry Setup
from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor

def setup_tracing(service_name: str):
    """Setup OpenTelemetry tracing"""
    provider = TracerProvider()
    
    exporter = OTLPSpanExporter(
        endpoint=os.getenv("OTEL_EXPORTER_OTLP_ENDPOINT", "http://jaeger:4317"),
        insecure=True
    )
    
    processor = BatchSpanProcessor(exporter)
    provider.add_span_processor(processor)
    
    trace.set_tracer_provider(provider)
    
    return trace.get_tracer(service_name)


# src/utils/metrics.py - Prometheus Metrics
from prometheus_client import Counter, Histogram, Gauge

# Request metrics
REQUEST_COUNT = Counter(
    "ai_service_requests_total",
    "Total number of requests",
    ["service", "endpoint", "status"]
)

REQUEST_LATENCY = Histogram(
    "ai_service_request_duration_seconds",
    "Request latency in seconds",
    ["service", "endpoint"]
)

# Model metrics
MODEL_REQUESTS = Counter(
    "ai_model_requests_total",
    "Model request count",
    ["model", "type"]
)

MODEL_LATENCY = Histogram(
    "ai_model_latency_seconds",
    "Model inference latency",
    ["model"]
)

# Resource metrics
GPU_UTILIZATION = Gauge(
    "ai_gpu_utilization_percent",
    "GPU utilization percentage",
    ["gpu_id"]
)
```

---

## 7. 🚀 DEPLOYMENT

<div align="center>

### Docker Configuration

</div>

```dockerfile
# services/python-services/ai-worker/Dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    ffmpeg \
    libgl1-mesa-glx \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY src/ ./src/

# Environment
ENV PYTHONUNBUFFERED=1
ENV OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4317

EXPOSE 8000

CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Requirements

```text
# services/python-services/ai-worker/requirements.txt
fastapi>=0.109.0
uvicorn[standard]>=0.27.0
pydantic>=2.5.0
openai>=1.12.0
anthropic>=0.18.0
aiohttp>=3.9.0
redis>=5.0.0
qdrant-client>=1.7.0
opentelemetry-api>=1.22.0
opentelemetry-sdk>=1.22.0
opentelemetry-exporter-otlp>=1.22.0
prometheus-client>=0.19.0
python-dotenv>=1.0.0
```

---

<div align="center>

## 🏆 PYTHON AI SERVICES DOCUMENTATION COMPLETE

### FastAPI • PyTorch • LangChain • Vector Search • Media Processing

</div>