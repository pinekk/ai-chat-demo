from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from starlette.concurrency import run_in_threadpool

from config import get_openai_client, get_settings


class ChatMessage(BaseModel):
    role: Literal["system", "user", "assistant"]
    content: str = Field(min_length=1)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1)


class ChatResponse(BaseModel):
    reply: str
    model: str


app = FastAPI(title="AI Chat Demo")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict[str, object]:
    settings = get_settings()
    return {
        "ok": True,
        "configured": settings.is_ready,
        "base_url": settings.effective_base_url,
        "model": settings.effective_model_name,
    }


@app.post("/api/chat", response_model=ChatResponse)
async def chat(payload: ChatRequest) -> ChatResponse:
    settings = get_settings()
    if not settings.is_ready:
        raise HTTPException(
            status_code=500,
            detail="请先在 backend/config.py 或 .env 中配置 OPENAI_BASE_URL、OPENAI_MODEL_NAME、OPENAI_API_KEY。",
        )

    messages = [message.model_dump() for message in payload.messages]

    try:
        completion = await run_in_threadpool(
            lambda: get_openai_client().chat.completions.create(
                model=settings.effective_model_name,
                messages=messages,
            )
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"模型请求失败：{exc}") from exc

    reply = completion.choices[0].message.content if completion.choices else ""
    return ChatResponse(reply=reply or "", model=settings.effective_model_name)
