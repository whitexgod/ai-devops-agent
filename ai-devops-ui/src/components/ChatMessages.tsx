import { useEffect, useMemo, useRef } from "react";
import { ChatMessage as Message } from "../types/chat";
import { ChatMessage } from "./ChatMessage";

interface ChatMessagesProps {
  messages: Message[];
  isLoading: boolean;
}

export function ChatMessages({ messages, isLoading }: ChatMessagesProps) {
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const grouped = useMemo(() => messages, [messages]);

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
      <div className="space-y-5">
        {grouped.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-mist/60">
            <div className="flex h-8 items-center gap-1 rounded-full border border-glow bg-white/5 px-3 shadow-glow">
              <span className="typing-dot h-2 w-2 rounded-full bg-aiCyan" />
              <span className="typing-dot h-2 w-2 rounded-full bg-aiCyan" />
              <span className="typing-dot h-2 w-2 rounded-full bg-aiCyan" />
            </div>
            <span className="text-xs uppercase tracking-[0.3em]">Analyzing</span>
          </div>
        )}

        <div ref={endRef} />
      </div>
    </div>
  );
}
