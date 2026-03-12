import { useEffect, useMemo, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { ChatMessage as ChatMessageType, SessionItem } from "./types/chat";
import {
  askAgent,
  checkHealth,
  createChat,
  deleteSessionById,
  getChatHistory,
  listSessions
} from "./services/api";
import { Sidebar } from "./components/Sidebar";
import { ChatLayout } from "./components/ChatLayout";

const initialMessage: ChatMessageType = {
  id: uuidv4(),
  role: "assistant",
  content:
    "Welcome to **AI DevOps Assistant**. Ask about outages, failed deploys, or error spikes.",
  timestamp: Date.now()
};

export default function App() {
  const [messages, setMessages] = useState<ChatMessageType[]>([initialMessage]);
  const [loading, setLoading] = useState(false);
  const [backendLive, setBackendLive] = useState<boolean | null>(null);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [sessions, setSessions] = useState<SessionItem[]>([]);

  useEffect(() => {
    let isMounted = true;

    const runHealthCheck = async () => {
      const healthy = await checkHealth();
      if (isMounted) setBackendLive(healthy);
    };

    runHealthCheck();
    const interval = setInterval(runHealthCheck, 15000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initChat = async () => {
      try {
        const stored = localStorage.getItem("ai_devops_session_id");
        const fetchedSessions = await listSessions();
        setSessions(fetchedSessions);

        if (stored) {
          setSessionId(stored);
          const history = await getChatHistory(stored);
          if (!isMounted) return;
          const hydrated = history.messages.map((msg) => {
            let result;
            if (msg.role === "assistant") {
              try {
                const parsed = JSON.parse(msg.content);
                if (
                  parsed &&
                  typeof parsed === "object" &&
                  typeof parsed.root_cause === "string" &&
                  Array.isArray(parsed.evidence) &&
                  Array.isArray(parsed.suggested_fix)
                ) {
                  result = parsed;
                }
              } catch {
                result = undefined;
              }
            }
            return {
              id: msg.id,
              role: msg.role,
              content: result?.root_cause ?? msg.content,
              result,
              timestamp: msg.created_at
            } as ChatMessageType;
          });
          setMessages(hydrated.length ? hydrated : [initialMessage]);
        } else {
          const created = await createChat();
          if (!isMounted) return;
          setSessionId(created.sessionId);
          localStorage.setItem("ai_devops_session_id", created.sessionId);
          const refreshed = await listSessions();
          setSessions(refreshed);
          const history = await getChatHistory(created.sessionId);
          if (!isMounted) return;
          const hydrated = history.messages.map((msg) => {
            let result;
            if (msg.role === "assistant") {
              try {
                const parsed = JSON.parse(msg.content);
                if (
                  parsed &&
                  typeof parsed === "object" &&
                  typeof parsed.root_cause === "string" &&
                  Array.isArray(parsed.evidence) &&
                  Array.isArray(parsed.suggested_fix)
                ) {
                  result = parsed;
                }
              } catch {
                result = undefined;
              }
            }
            return {
              id: msg.id,
              role: msg.role,
              content: result?.root_cause ?? msg.content,
              result,
              timestamp: msg.created_at
            } as ChatMessageType;
          });
          setMessages(hydrated.length ? hydrated : [initialMessage]);
        }
        setSessionLoaded(true);
      } catch (error) {
        localStorage.removeItem("ai_devops_session_id");
        setMessages([initialMessage]);
        setSessionLoaded(true);
      }
    };

    initChat();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSend = async (content: string) => {
    const userMessage: ChatMessageType = {
      id: uuidv4(),
      role: "user",
      content,
      timestamp: Date.now()
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      if (backendLive === false) {
        throw new Error("Backend is offline. Please try again later.");
      }
      const response = await askAgent(content, sessionId);
      setSessionId(response.sessionId);
      localStorage.setItem("ai_devops_session_id", response.sessionId);
      const refreshed = await listSessions();
      setSessions(refreshed);
      const assistantMessage: ChatMessageType = {
        id: uuidv4(),
        role: "assistant",
        content: response?.result?.root_cause
          ? response.result.root_cause
          : "No root cause returned.",
        result: response.result,
        timestamp: Date.now()
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      const assistantMessage: ChatMessageType = {
        id: uuidv4(),
        role: "assistant",
        content: `Error: ${(error as Error).message}`,
        timestamp: Date.now()
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    const reset = async () => {
      try {
        const created = await createChat();
        setSessionId(created.sessionId);
        localStorage.setItem("ai_devops_session_id", created.sessionId);
        const refreshed = await listSessions();
        setSessions(refreshed);
      } catch {
        setSessionId(undefined);
        localStorage.removeItem("ai_devops_session_id");
      } finally {
        setMessages([initialMessage]);
      }
    };
    reset();
  };

  const handleSelectSession = async (id: string) => {
    try {
      setSessionId(id);
      localStorage.setItem("ai_devops_session_id", id);
      const history = await getChatHistory(id);
      const hydrated = history.messages.map((msg) => {
        let result;
        if (msg.role === "assistant") {
          try {
            const parsed = JSON.parse(msg.content);
            if (
              parsed &&
              typeof parsed === "object" &&
              typeof parsed.root_cause === "string" &&
              Array.isArray(parsed.evidence) &&
              Array.isArray(parsed.suggested_fix)
            ) {
              result = parsed;
            }
          } catch {
            result = undefined;
          }
        }
        return {
          id: msg.id,
          role: msg.role,
          content: result?.root_cause ?? msg.content,
          result,
          timestamp: msg.created_at
        } as ChatMessageType;
      });
      setMessages(hydrated.length ? hydrated : [initialMessage]);
    } catch {
      setMessages([initialMessage]);
    }
  };

  const handleDeleteSession = async (id: string) => {
    await deleteSessionById(id);
    const refreshed = await listSessions();
    setSessions(refreshed);
    if (sessionId === id) {
      handleClear();
    }
  };

  const stats = useMemo(() => {
    const userMessages = messages.filter((m) => m.role === "user").length;
    return { userMessages };
  }, [messages]);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        sessions={sessions}
        activeSessionId={sessionId}
        onNewChat={handleClear}
        onSelectSession={handleSelectSession}
        onDeleteSession={handleDeleteSession}
      />
      <main className="flex flex-1 flex-col min-h-screen">
        <ChatLayout
          header={
            <header className="flex items-center justify-between border-b border-glow bg-white/5 px-6 py-4 backdrop-blur-md">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-mist/50">
                  Live Incident Chat
                </p>
                <h2 className="text-xl font-semibold text-mist">Ops Command Center</h2>
              </div>
              <div className="flex items-center gap-3 text-xs text-mist/60">
                <span className="rounded-full border border-glow bg-white/5 px-3 py-1">
                  {stats.userMessages} questions
                </span>
                <span
                  className={`rounded-full border px-3 py-1 ${
                    backendLive
                      ? "border-aiCyan/40 bg-aiCyan/10 text-aiCyan"
                      : "border-aiPurple/40 bg-aiPurple/10 text-aiPurple"
                  }`}
                >
                  {backendLive === null
                    ? "Checking..."
                    : backendLive
                      ? "Backend Live"
                      : "Backend Down"}
                </span>
                <button
                  onClick={handleClear}
                  className="rounded-full border border-glow bg-white/5 px-3 py-1 transition hover:shadow-glow"
                >
                  Clear
                </button>
              </div>
            </header>
          }
          messages={messages}
          isLoading={loading}
          onSend={handleSend}
          inputDisabled={loading || backendLive === false}
          footerHint="Tip: Use Shift + Enter for a new line. The assistant can return structured incident reports."
        />
      </main>
    </div>
  );
}
