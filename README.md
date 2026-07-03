# React + FastAPI AI Chat Demo

一个最小可运行的 AI 对话 demo：React 负责聊天界面，FastAPI 负责调用 OpenAI Python SDK。`base_url`、`model_name`、`api_key` 可以直接在代码里硬编码，也可以用 `.env` 覆盖。

## 配置方式

优先级：`.env` > `backend/config.py` 中的硬编码默认值。

直接修改 [backend/config.py](/Users/hxert/Documents/aichat/backend/config.py)：

```python
HARDCODED_BASE_URL = "https://api.openai.com/v1"
HARDCODED_MODEL_NAME = "gpt-4o-mini"
HARDCODED_API_KEY = "your-api-key"
```

或者复制 `.env.example` 为 `.env`，放在项目根目录或 `backend/` 目录：

```bash
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL_NAME=gpt-4o-mini
OPENAI_API_KEY=your-api-key
```

## 启动后端

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

## 启动前端

```bash
cd frontend
npm install
npm run dev
```

打开 Vite 输出的地址，默认是 `http://localhost:5173`。

## API

- `GET /api/health`：健康检查和当前模型信息，不返回 API key
- `POST /api/chat`：发送消息数组，返回 assistant 回复
