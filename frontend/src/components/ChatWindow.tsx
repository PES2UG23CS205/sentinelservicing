import React, { useRef, useEffect } from "react";
import { ChatMessage, MessageItem } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { LoadingSpinner } from "./LoadingSpinner";
import { MessageSquare } from "lucide-react";

interface ChatWindowProps {
  messages: MessageItem[];
  onSend: (text: string) => void;
  loading: boolean;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ messages, onSend, loading }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-[600px]">
      {/* Panel Header */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 rounded-t-xl flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <MessageSquare className="w-4 h-4 text-amex-blue" />
          <h2 className="text-sm font-semibold text-slate-800">Amex Customer AI Servicing Assistant</h2>
        </div>
        <span className="text-[11px] font-medium text-slate-500 bg-slate-200/70 px-2 py-0.5 rounded">
          Interactive Chat
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-amex-blue flex items-center justify-center mb-3">
              <MessageSquare className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-slate-600">Welcome to American Express Cardmember Servicing</p>
            <p className="text-xs text-slate-400 max-w-xs mt-1">
              Select a quick prompt below or type your servicing request (Fee Waivers, Credit Line Increase, Card Block).
            </p>
          </div>
        ) : (
          messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)
        )}

        {loading && <LoadingSpinner label="Evaluating Policy Guardrails & Execution Tools..." />}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <ChatInput onSend={onSend} disabled={loading} />
    </div>
  );
};
