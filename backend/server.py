import json, uuid
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from starlette.responses import Response
from .agent import plan_travel_stream
from .memory import memory

app = FastAPI(title="Travel Planner API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


class SSE(StreamingResponse):
    """带防缓冲头的 SSE 响应"""
    def __init__(self, content, **kw):
        super().__init__(content, media_type="text/event-stream", **kw)
        self.headers["Cache-Control"] = "no-cache, no-transform"
        self.headers["X-Accel-Buffering"] = "no"
        self.headers["Connection"] = "keep-alive"


@app.post("/api/chat/stream")
async def chat_stream(req: Request):
    body = await req.json()
    preference = body.get("preference", "")
    location = body.get("location", "")
    session_id = body.get("session_id", str(uuid.uuid4())[:8])

    async def gen():
        async for event in plan_travel_stream(preference, location, session_id):
            yield event

    return SSE(gen())


@app.get("/api/session/{session_id}/history")
async def session_history(session_id: str):
    col = memory._get_collection(session_id)
    results = col.get()
    return {"session_id": session_id, "count": col.count(),
            "items": [{"id": i, "doc": d, "meta": m} for i, d, m in zip(results["ids"], results["documents"], results["metadatas"])]}


@app.delete("/api/session/{session_id}")
async def clear_session(session_id: str):
    memory.clear(session_id)
    return {"status": "cleared"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.server:app", host="0.0.0.0", port=8000, reload=True)
