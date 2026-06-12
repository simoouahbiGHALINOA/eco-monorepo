from fastapi import FastAPI
import uvicorn

app = FastAPI()

@app.get("/")
async def root():
    return {"service": "ai-worker", "status": "online", "capabilities": ["RAG", "Agentic Workflows"]}

@app.post("/process")
async def process_query(query: str):
    # Stub for RAG/Agentic logic
    return {"result": f"Processed query: {query} using RAG pipeline"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
