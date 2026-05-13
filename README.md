<h1 align="center">旅游规划助手 Travel Assistant Agent</h1>
<p align="center">
  <img src="https://img.shields.io/badge/Python-3.10+-blue" />
  <img src="https://img.shields.io/badge/React-18-61dafb" />
  <img src="https://img.shields.io/badge/FastAPI-0.115+-009688" />
  <img src="https://img.shields.io/badge/license-MIT-green" />
</p>

<p align="center">基于 <b>LangGraph + FastAPI + React</b> 的智能旅游规划助手<br/>
支持联网搜索核查、流式输出、中转交通分析与会话记忆 (RAG)</p>

<p align="center">
  <a href="https://www.bilibili.com/video/BV1gh516SEEG/">演示视频 (Bilibili)</a>
</p>

## 核心亮点

<table>
<tr>
<td width="50%">

- **联网事实核查** — Tavily API 实时搜索航班/高铁/评价，**不编造任何数据**
- **中转感知路由** — 小城市出发自动规划经最近枢纽的中转方案，分段估算费用
- **真实性标注** — 无机场城市明确标注 🚫，无直达标注中转站，无报价标注"暂无"
- **流式 SSE 输出** — 推荐 → 逐个城市分析 → 总结，逐步推送到前端

</td>
<td width="50%">

- **RAG 会话记忆** — ChromaDB 向量存储对话，新查询自动关联历史上下文
- **结构化 UI** — 暗色主题 + 图标系统 + 颜色编码（绿=直达 / 黄=中转 / 红=无机场）
- **城市全覆盖** — 34 个省级行政区、500+ 市区级联选择
- **一键启动** — `python run.py` 自动拉起前后端并打开浏览器

</td>
</tr>
</table>

## 架构

```
用户输入 → LangGraph Agent (三步流水线)
                │
    ┌───────────┼───────────┐
    ▼           ▼           ▼
  推荐节点    搜索分析节点   总结节点
  (LLM推理)   (Tavily搜索   (结构化JSON)
               + LLM分析)
                │
    ┌───────────┴───────────┐
    ▼                       ▼
  SSE 流式推送             ChromaDB 记忆存储
    │
    ▼
  React 前端 (渐近渲染)
```

## 技术栈

| 层级 | 技术 |
|------|------|
| 后端框架 | FastAPI + Uvicorn |
| AI Agent 编排 | LangGraph |
| 大模型 | Qwen-Plus (DashScope / OpenAI 兼容) |
| 联网搜索 | Tavily Search API |
| 向量数据库 | ChromaDB |
| 前端 | React 18 + Vite |
| 流式通信 | SSE (Server-Sent Events) |

## 项目结构

```
travel_assistant_agent/
├── run.py                 # 一键启动脚本
├── start.bat              # Windows 快捷启动
├── requirements.txt       # Python 依赖
├── backend/
│   ├── server.py          # FastAPI 服务 + SSE 端点
│   ├── agent.py           # LangGraph Agent 核心逻辑
│   └── memory.py          # ChromaDB RAG 会话记忆
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # 主界面 + 流式渲染
│   │   └── index.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── .gitignore
```

## 快速开始

### 前提

- Python 3.10+ / Node.js 18+
- [DashScope API Key](https://dashscope.console.aliyun.com/)（免费额度）
- [Tavily API Key](https://tavily.com/)（免费额度 1000 次/月）

### 安装

```bash
# 设置环境变量
set DASHSCOPE_API_KEY=your-key      # Windows
set TAVILY_API_KEY=your-key
# 或
export DASHSCOPE_API_KEY=your-key   # macOS / Linux
export TAVILY_API_KEY=your-key

pip install -r requirements.txt
cd frontend && npm install && cd ..
```

### 启动

```bash
python run.py          # 自动启动前后端 + 打开浏览器
```

或手动分开启动：
```bash
python -m backend.server          # 后端 → :8000
cd frontend && npm run dev        # 前端 → :3000
```

浏览器打开 `http://localhost:3000`，选择出发城市，输入偏好即可。

## API

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/chat/stream` | `POST` | SSE 流式对话 |
| `/api/session/{id}/history` | `GET` | 查询会话记忆 |
| `/api/session/{id}` | `DELETE` | 清除会话 |

### 流式对话请求体

```json
{
  "preference": "我想去海边度假",
  "location": "广东中山",
  "session_id": "abc123"
}
```

## 演示

[![演示视频](https://img.shields.io/badge/Bilibili-演示视频-00a1d6?logo=bilibili)](https://www.bilibili.com/video/BV1gh516SEEG/)

## License

MIT
