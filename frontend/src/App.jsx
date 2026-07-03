import { useEffect, useMemo, useRef, useState } from "react";
import { Bot, LoaderCircle, SendHorizontal, Trash2, UserRound } from "lucide-react";

const initialMessages = [
  {
    role: "assistant",
    content: "你好，我是这个 demo 的 AI 助手。配置好后端参数后，就可以开始测试对话。",
  },
];

export default function App() {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [serverInfo, setServerInfo] = useState(null);
  const listRef = useRef(null);

  const canSend = useMemo(() => input.trim().length > 0 && !isSending, [input, isSending]);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then(setServerInfo)
      .catch(() => {
        setServerInfo({ ok: false, configured: false, model: "unknown" });
      });
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isSending]);

  async function sendMessage(event) {
    event.preventDefault();
    if (!canSend) return;

    const userMessage = { role: "user", content: input.trim() };
    const nextMessages = [...messages.filter((message) => message.role !== "system"), userMessage];
    const apiMessages = nextMessages.filter((message, index) => {
      return !(index === 0 && message.role === "assistant");
    });

    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "请求失败");
      }

      setMessages((current) => [...current, { role: "assistant", content: data.reply }]);
      setServerInfo((current) => ({ ...(current || {}), model: data.model, configured: true }));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSending(false);
    }
  }

  function clearChat() {
    setMessages(initialMessages);
    setError("");
  }

  return (
    <main className="app-shell">
      <section className="chat-panel" aria-label="AI 对话">
        <header className="chat-header">
          <div>
            <p className="eyebrow">React + FastAPI</p>
            <h1>AI Chat Demo</h1>
          </div>
          <div className="status-area">
            <span className={serverInfo?.configured ? "status ready" : "status"}>
              {serverInfo?.configured ? "已配置" : "待配置"}
            </span>
            <span className="model-name">{serverInfo?.model || "读取中"}</span>
          </div>
        </header>

        <div ref={listRef} className="message-list">
          {messages.map((message, index) => (
            <article key={`${message.role}-${index}`} className={`message ${message.role}`}>
              <div className="avatar" aria-hidden="true">
                {message.role === "user" ? <UserRound size={18} /> : <Bot size={18} />}
              </div>
              <div className="bubble">
                <span className="role-label">{message.role === "user" ? "You" : "Assistant"}</span>
                <p>{message.content}</p>
              </div>
            </article>
          ))}
          {isSending && (
            <article className="message assistant">
              <div className="avatar" aria-hidden="true">
                <Bot size={18} />
              </div>
              <div className="bubble loading">
                <LoaderCircle size={18} className="spin" />
                <span>生成中</span>
              </div>
            </article>
          )}
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form className="composer" onSubmit={sendMessage}>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                sendMessage(event);
              }
            }}
            placeholder="输入消息，Enter 发送，Shift + Enter 换行"
            rows={3}
          />
          <div className="composer-actions">
            <button type="button" className="icon-button secondary" onClick={clearChat} title="清空对话">
              <Trash2 size={18} />
            </button>
            <button type="submit" className="send-button" disabled={!canSend} title="发送消息">
              {isSending ? <LoaderCircle size={18} className="spin" /> : <SendHorizontal size={18} />}
              <span>发送</span>
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
