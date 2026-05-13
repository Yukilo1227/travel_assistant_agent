import os, json, asyncio
from datetime import datetime
from typing import AsyncIterator
from langchain_core.messages import HumanMessage
from langchain_openai import ChatOpenAI
from tavily import TavilyClient
from .memory import memory

llm = ChatOpenAI(
    model="qwen-plus",
    base_url="https://dashscope.aliyuncs.com/compatible-mode/v1",
    api_key=os.getenv("DASHSCOPE_API_KEY"),
    temperature=0.1,
)
tavily = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))


def _now():
    return datetime.now().strftime("%Y年%m月")


def _search(q: str, n: int = 3) -> str:
    try:
        return "\n".join(r["content"] for r in tavily.search(q, max_results=n)["results"])
    except:
        return ""


def _llm_json(prompt: str) -> dict:
    resp = llm.invoke([HumanMessage(content=prompt)])
    try:
        return json.loads(resp.content.strip().replace("```json", "").replace("```", ""))
    except:
        return {}


def recommend(pref: str, loc: str, ctx: str) -> list:
    loc_hint = f"出发：{loc}。" if loc else ""
    mem = f"历史：{ctx}" if ctx else ""
    data = _llm_json(f"""中国旅游专家。{_now()}。{loc_hint}{mem}
偏好："{pref}"。推荐3-5个国内目的地，配亮点(15字内)。
JSON：{{"destinations":[{{"city":"名","highlight":"亮点"}}]}}。只返回JSON。""")
    return data.get("destinations", [{"city": "黄山", "highlight": "奇松怪石云海温泉"}])


def analyze_one(city: str, highlight: str, loc: str, today: str) -> tuple:
    review = _search(f"{city} 旅游真实评价 {today}")
    dest_airport = _search(f"{city} 民航机场")
    route_flight = _search(f"从{loc}到{city} 怎么坐飞机 中转 航班 价格") if loc else _search(f"飞{city} 航班价格")
    route_train = _search(f"从{loc}到{city} 高铁 火车 怎么走 中转 票价") if loc else _search(f"{city} 高铁 火车 票价")
    hub = _search(f"从{loc}出发 最近的机场 高铁站 去哪个城市中转方便") if loc else ""

    prompt = f"""交通分析师。从{loc or '出发地'}到{city}。严格基于搜索，禁止编造。

【评价】{review[:1000]}
【{city}机场】{dest_airport[:600]}
【航班路线】{route_flight[:800]}
【铁路路线】{route_train[:800]}
【就近枢纽】{hub[:600]}

规则：无机场标注无机场；无直飞标注中转方案+分段费用；无直达高铁标注中转方案+分段费用；搜不到写"暂无报价"。人民币。

JSON：
{{"score":1-10,"review_summary":"20字评价","has_airport":true/false,
"flight_route":"如实", "train_route":"如实",
"best_season":"季节","tips":"10字建议"}}
只返回JSON。"""

    result = _llm_json(prompt)
    for k, v in {"score": 7, "review_summary": "信息不足", "has_airport": False,
                 "flight_route": "未查到", "train_route": "未查到",
                 "best_season": "春秋季", "tips": "提前规划"}.items():
        result.setdefault(k, v)
    result["highlight"] = highlight
    return city, result


def summarize(analysis: dict, loc: str) -> dict:
    """输出结构化JSON，前端渲染"""
    prompt = f"""旅行规划师。从{loc}出发。数据：
{json.dumps(analysis, ensure_ascii=False, indent=2)}

输出JSON：
{{"opening":"一句话开场(15字内)",
 "top_pick":"{{城市名}}",
 "top_reason":"首选理由(20字内)",
 "cities":[{{"city":"名","score":分,"highlight":"亮点","flight":"航班方案","train":"高铁方案","season":"季节","tip":"建议"}}],
 "closing":"一句话收尾(20字内)"}}
只返回JSON，精简。"""

    return _llm_json(prompt)


# ========== 流式引擎 ==========
async def plan_travel_stream(
    user_input: str, user_location: str = "", session_id: str = "default"
) -> AsyncIterator[str]:

    def emit(typ: str, **kw):
        kw["type"] = typ
        return f"data: {json.dumps(kw, ensure_ascii=False)}\n\n"

    ctx = memory.retrieve(session_id, user_input)
    memory.store(session_id, "user", user_input)

    yield emit("status", text="正在推荐目的地...")
    cities = await asyncio.to_thread(recommend, user_input, user_location, ctx)
    yield emit("candidates", data=cities)

    yield emit("status", text=f"正在核查 {len(cities)} 个目的地的交通方案...")
    today = _now()
    loop = asyncio.get_event_loop()
    tasks = [loop.run_in_executor(None, analyze_one, c["city"], c["highlight"], user_location, today) for c in cities]

    analysis = {}
    for i, coro in enumerate(tasks):
        city, info = await coro
        info["city"] = city
        analysis[city] = info
        yield emit("city_analysis", data=info, progress=f"{i+1}/{len(cities)}")

    yield emit("status", text="正在生成总结...")
    summary = await asyncio.to_thread(summarize, analysis, user_location)
    memory.store(session_id, "assistant", json.dumps(summary, ensure_ascii=False))
    yield emit("final", summary=summary)
    yield emit("done")
