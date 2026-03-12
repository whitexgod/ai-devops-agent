import { useMemo } from "react";
import { marked } from "marked";
import { ChatMessage as Message } from "../types/chat";
import { IncidentReportCard } from "./IncidentReportCard";

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  const parsed = useMemo(() => {
    if (isUser) return { report: null, text: message.content };
    if (message.result) return { report: message.result, text: "" };
    return { report: null, text: message.content };
  }, [message.content, isUser, message.result]);

  const html = useMemo(() => {
    if (isUser || parsed.report) return null;
    return marked.parse(parsed.text, { mangle: false, headerIds: false });
  }, [parsed.report, parsed.text, isUser]);

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`message-enter max-w-[80%] rounded-2xl px-4 py-3 text-sm shadow-lg ${
          isUser
            ? "bg-gradient-to-br from-bubbleUserFrom to-bubbleUserTo text-mist border border-glow shadow-glow"
            : "bg-bubbleAi text-mist border border-glow shadow-glow"
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : parsed.report ? (
          <IncidentReportCard report={parsed.report} />
        ) : (
          <div
            className="prose prose-invert max-w-none prose-pre:rounded-xl prose-pre:bg-bubbleAi prose-pre:text-mist"
            dangerouslySetInnerHTML={{ __html: html ?? "" }}
          />
        )}
      </div>
    </div>
  );
}
