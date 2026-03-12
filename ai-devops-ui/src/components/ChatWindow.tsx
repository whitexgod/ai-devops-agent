import { ChatMessage as Message } from "../types/chat";
import { ChatMessages } from "./ChatMessages";

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
}

export function ChatWindow({ messages, isLoading }: ChatWindowProps) {
  return <ChatMessages messages={messages} isLoading={isLoading} />;
}
