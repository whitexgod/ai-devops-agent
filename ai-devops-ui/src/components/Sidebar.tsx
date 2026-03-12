interface SidebarProps {
  sessions: Array<{ id: string; title: string; created_at: number }>;
  activeSessionId?: string;
  onNewChat: () => void;
  onSelectSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
}

export function Sidebar({
  sessions,
  activeSessionId,
  onNewChat,
  onSelectSession,
  onDeleteSession
}: SidebarProps) {
  return (
    <aside className="chat-grid hidden w-72 flex-col border-r border-glow bg-white/5 p-6 backdrop-blur-md lg:flex">
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.3em] text-aiCyan/70">Project</p>
        <h1 className="text-2xl font-semibold text-mist">AI DevOps Assistant</h1>
      </div>

      <button
        onClick={onNewChat}
        className="mb-6 rounded-xl border border-glow bg-white/5 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-aiCyan shadow-glow transition hover:shadow-glowStrong"
      >
        New Chat
      </button>

      <div className="flex-1 overflow-y-auto">
        <p className="text-xs uppercase tracking-[0.3em] text-mist/50">Recent</p>
        <ul className="mt-4 space-y-3 text-sm text-mist/80">
          {sessions.length === 0 ? (
            <li className="rounded-xl border border-glow bg-white/5 p-3 text-xs text-mist/50">
              No conversations yet.
            </li>
          ) : (
            sessions.map((session) => (
              <li
                key={session.id}
                className={`rounded-xl border border-glow bg-white/5 p-3 transition ${
                  session.id === activeSessionId ? "shadow-glow" : ""
                }`}
              >
                <button
                  onClick={() => onSelectSession(session.id)}
                  className="w-full text-left text-sm text-mist"
                >
                  {session.title}
                </button>
                <div className="mt-2 flex items-center justify-between text-xs text-mist/50">
                  <span>{new Date(session.created_at).toLocaleDateString()}</span>
                  <button
                    onClick={() => onDeleteSession(session.id)}
                    className="rounded-md border border-glow px-2 py-1 text-[10px] uppercase tracking-wider text-aiPurple transition hover:shadow-glow"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      <div className="pt-6 text-xs text-mist/40">Status: Live</div>
    </aside>
  );
}
