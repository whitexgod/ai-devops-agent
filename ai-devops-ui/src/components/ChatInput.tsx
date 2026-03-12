import { useState } from "react";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState("");

  const handleSend = () => {
    if (!value.trim()) return;
    onSend(value.trim());
    setValue("");
  };

  return (
    <div className="flex items-center gap-3 rounded-xl border border-cyan-400/20 bg-[#0F1626] px-4 py-3 shadow-glow backdrop-blur-md focus-within:border-cyan-400/40">
      <textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            handleSend();
          }
        }}
        rows={1}
        placeholder="Ask about an incident, outage, or alert..."
        className="max-h-40 flex-1 resize-none border-none bg-transparent text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-0 focus:border-transparent"
      />
      <button
        onClick={handleSend}
        disabled={disabled}
        className="flex h-10 items-center justify-center rounded-lg bg-gradient-to-r from-cyan-400 to-purple-500 px-5 text-xs font-semibold uppercase tracking-wider text-navy transition-all hover:opacity-90 disabled:opacity-40"
      >
        Send
      </button>
    </div>
  );
}
