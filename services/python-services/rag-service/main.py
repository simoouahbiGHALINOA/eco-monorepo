from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
from qdrant_client import QdrantClient
from qdrant_client.http import models
from sentence_transformers import SentenceTransformer
import redis
import json
import os
import logging
from fastapi.middleware.cors import CORSMiddleware
from prometheus_fastapi_instrumentator import Instrumentator
from opentelemetry import trace
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor

# --- Logging Setup ---
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("rag-service")

# --- Configuration ---
QDRANT_HOST = os.getenv("QDRANT_HOST", "eco-qdrant")
QDRANT_PORT = int(os.getenv("QDRANT_PORT", 6333))
REDIS_HOST = os.getenv("REDIS_HOST", "eco-redis")
REDIS_PORT = int(os.getenv("REDIS_PORT", 6379))
COLLECTION_NAME = "eco_documents"
MEMORY_EXPIRY = 3600  # 1 hour
OTEL_ENDPOINT = os.getenv("OTEL_EXPORTER_OTLP_ENDPOINT", "http://jaeger:4317")

# --- Observability Setup ---
# Tracing
resource = Resource.create({"service.name": "eco-rag-service"})
provider = TracerProvider(resource=resource)
processor = BatchSpanProcessor(OTLPSpanExporter(endpoint=OTEL_ENDPOINT, insecure=True))
provider.add_span_processor(processor)
trace.set_tracer_provider(provider)

# --- Models ---
class QueryRequest(BaseModel):
    user_id: str
    query: str
    session_id: Optional[str] = "default"

class IndexRequest(BaseModel):
    text: str
    metadata: dict

# --- Initialization ---
app = FastAPI(title="RAG Service")

# CORS Configuration
allowed_origins = os.getenv("ALLOWED_ORIGINS", "").split(",")
if not allowed_origins or allowed_origins == [""]:
    origins = ["*"] # Default to allow all for flexible vercel subdomains in FastAPI
else:
    origins = allowed_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Instrument FastAPI for Metrics
Instrumentator().instrument(app).expose(app)

# Instrument FastAPI for Tracing
FastAPIInstrumentor.instrument_app(app)

qdrant_client = QdrantClient(host=QDRANT_HOST, port=QDRANT_PORT)
redis_client = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, decode_responses=True)
embedding_model = SentenceTransformer('all-MiniLM-L6-v2')

# Ensure collection exists
def init_collection():
    try:
        collections = qdrant_client.get_collections().collections
        if not any(c.name == COLLECTION_NAME for c in collections):
            qdrant_client.create_collection(
                collection_name=COLLECTION_NAME,
                vectors_config=models.VectorParams(size=384, distance=models.Distance.COSINE),
            )
            logger.info(f"Created collection {COLLECTION_NAME}")
    except Exception as e:
        logger.error(f"Error initializing collection: {e}")

@app.on_event("startup")
async def startup_event():
    init_collection()

# --- Memory Layer ---
def get_conversation_history(user_id: str, session_id: str) -> List[dict]:
    key = f"history:{user_id}:{session_id}"
    history = redis_client.lrange(key, 0, -1)
    return [json.loads(h) for h in history]

def add_to_history(user_id: str, session_id: str, role: str, content: str):
    key = f"history:{user_id}:{session_id}"
    redis_client.rpush(key, json.dumps({"role": role, "content": content}))
    redis_client.expire(key, MEMORY_EXPIRY)

# --- RAG Pipeline ---
@app.post("/index")
async def index_document(req: IndexRequest):
    logger.info(f"Indexing document for text: {req.text[:50]}...")
    vector = embedding_model.encode(req.text).tolist()
    qdrant_client.upsert(
        collection_name=COLLECTION_NAME,
        points=[
            models.PointStruct(
                id=qdrant_client.get_collection(COLLECTION_NAME).vectors_config.params.size, 
                vector=vector,
                payload={"text": req.text, **req.metadata}
            )
        ]
    )
    return {"status": "indexed"}

@app.post("/query")
async def rag_query(req: QueryRequest):
    logger.info(f"Processing RAG query for user {req.user_id}: {req.query[:50]}...")
    
    # 1. Generate Embedding for Query
    query_vector = embedding_model.encode(req.query).tolist()

    # 2. Retrieve Relevant Documents
    search_results = qdrant_client.search(
        collection_name=COLLECTION_NAME,
        query_vector=query_vector,
        limit=3
    )
    
    context = "\n".join([res.payload['text'] for res in search_results])
    
    # 3. Get Conversation Memory
    history = get_conversation_history(req.user_id, req.session_id)
    history_text = "\n".join([f"{h['role']}: {h['content']}" for h in history])
    
    # 4. Augment Prompt (Simulated LLM call)
    prompt = f\"\"\"\n    System: Use the following context and history to answer the user query.\n    \n    Context:\n    {context}\n    \n    History:\n    {history_text}\n    \n    User: {req.query}\n    Assistant:\n    \"\"\"\n    
    # Simulated LLM Response
    response_text = f"[Simulated LLM Response based on context and history]\nQuery: {req.query}\nContext used: {len(search_results)} docs."
    
    # 5. Update Memory
    add_to_history(req.user_id, req.session_id, "user", req.query)
    add_to_history(req.user_id, req.session_id, "assistant", response_text)

    return {
        "response": response_text,
        "context_used": [res.payload['text'] for res in search_results],
        "history_length": len(history)
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8003)
