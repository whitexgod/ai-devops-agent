import { ReactNode } from "react";
import { ChatMessage as Message } from "../types/chat";
import { ChatMessages } from "./ChatMessages";
import { ChatInput } from "./ChatInput";

interface ChatLayoutProps {
  header: ReactNode;
  messages: Message[];
  isLoading: boolean;
  onSend: (message: string) => void;
  inputDisabled?: boolean;
  footerHint?: string;
}

export function ChatLayout({
  header,
  messages,
  isLoading,
  onSend,
  inputDisabled,
  footerHint
}: ChatLayoutProps) {
  return (
    <div className="flex h-screen flex-1 flex-col overflow-hidden">
      {header}
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-hidden px-6 py-6">
          <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-glow bg-white/5 shadow-glow backdrop-blur-md">
            <ChatMessages messages={messages} isLoading={isLoading} />
          </div>
        </div>
        <div className="border-t border-glow bg-white/5 px-6 py-4 backdrop-blur-md">
          <ChatInput onSend={onSend} disabled={inputDisabled} />
          {footerHint ? <p className="mt-2 text-xs text-mist/40">{footerHint}</p> : null}
        </div>
      </div>
    </div>
  );
}
