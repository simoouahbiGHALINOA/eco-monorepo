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
    return {"service": "media-processor", "status": "online", "capabilities": ["Video Processing", "Audio Processing"]}

@app.post("/process-media")
async def process_media(file_id: str):
    # Stub for media processing logic
    return {"status": "processing", "file_id": file_id}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)
