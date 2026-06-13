from fastapi import FastAPI
import uvicorn
from prometheus_client import make_asgi_app

app = FastAPI()

# Add Prometheus metrics endpoint
metrics_app = make_asgi_app()
app.mount("/metrics", metrics_app)

@app.get("/health")
async def health_check():
    return {"status": "ok"}

@app.get("/")
async def root():
    return {"service": "ai-worker", "status": "online", "capabilities": ["RAG", "Agentic Workflows"]}

@app.post("/process")
async def process_query(query: str):
    # Stub for RAG/Agentic logic
    return {"result": f"Processed query: {query} using RAG pipeline"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
