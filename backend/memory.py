import chromadb
from chromadb.config import Settings
from datetime import datetime


class TravelMemory:
    """基于 ChromaDB 的短时会话记忆，存储对话摘要用于 RAG 检索"""

    def __init__(self):
        self.client = chromadb.Client(Settings(anonymized_telemetry=False))
        self.collections = {}

    def _get_collection(self, session_id: str):
        if session_id not in self.collections:
            self.collections[session_id] = self.client.get_or_create_collection(
                name=f"travel_{session_id}"
            )
        return self.collections[session_id]

    def store(self, session_id: str, role: str, content: str):
        """存储一条对话到向量库"""
        col = self._get_collection(session_id)
        ts = datetime.now().isoformat()
        col.add(
            documents=[content],
            metadatas=[{"role": role, "time": ts}],
            ids=[f"{session_id}_{col.count()}"],
        )

    def retrieve(self, session_id: str, query: str, top_k: int = 3) -> str:
        """检索相关历史对话，返回拼接后的上下文字符串"""
        col = self._get_collection(session_id)
        if col.count() == 0:
            return ""
        results = col.query(query_texts=[query], n_results=min(top_k, col.count()))
        docs = results.get("documents", [[]])[0]
        if not docs:
            return ""
        return "\n".join(f"- {d}" for d in docs)

    def clear(self, session_id: str):
        if session_id in self.collections:
            self.client.delete_collection(name=f"travel_{session_id}")
            del self.collections[session_id]


memory = TravelMemory()
