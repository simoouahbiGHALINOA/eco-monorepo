from fastapi import FastAPI
import uvicorn
from fastapi.middleware.cors import CORSMiddleware
import os
from prometheus_client import make_asgi_app

app = FastAPI()

# Add Prometheus metrics endpoint
metrics_app = make_asgi_app()
app.mount("/metrics", metrics_app)

# CORS Configuration
allowed_origins = os.getenv("ALLOWED_ORIGINS", "").split(",")
if not allowed_origins or allowed_origins == [""]:
    origins = ["*"]
else:
    origins = allowed_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "ok"}

@app.get("/")
async def root():
    return {"service": "search-service", "status": "online", "capabilities": ["Semantic Search"]}

@app.get("/search")
async def search(q: str):
    # Stub for semantic search logic
    return {"query": q, "results": ["result1", "result2"]}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8002)
