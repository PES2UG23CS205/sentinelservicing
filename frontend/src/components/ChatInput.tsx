import React, { useState } from "react";
import { Send, Sparkles } from "lucide-react";

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSend, disabled = false }) => {
  const [input, setInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || disabled) return;
    onSend(input.trim());
    setInput("");
  };

  const handleChipClick = (prompt: string) => {
    if (disabled) return;
    onSend(prompt);
  };

  return (
    <div className="border-t border-slate-200 bg-white p-3 sm:p-4 rounded-b-xl">
      {/* Quick Suggestion Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2.5 text-xs">
        <span className="text-slate-400 font-medium text-[11px] shrink-0 flex items-center gap-1 mr-1">
          <Sparkles className="w-3 h-3 text-amber-500" /> Prompts:
        </span>
        <button
          type="button"
          onClick={() => handleChipClick("Waive my $39 annual fee")}
          disabled={disabled}
          className="px-2.5 py-1 bg-slate-100 hover:bg-blue-50 hover:text-amex-blue hover:border-blue-200 border border-slate-200 rounded-full text-slate-600 transition shrink-0"
        >
          Waive $39 Fee (Approved)
        </button>
        <button
          type="button"
          onClick={() => handleChipClick("Increase my credit limit to $35,000")}
          disabled={disabled}
          className="px-2.5 py-1 bg-slate-100 hover:bg-blue-50 hover:text-amex-blue hover:border-blue-200 border border-slate-200 rounded-full text-slate-600 transition shrink-0"
        >
          Increase Limit to $35k
        </button>
        <button
          type="button"
          onClick={() => handleChipClick("Waive my $500 fee")}
          disabled={disabled}
          className="px-2.5 py-1 bg-slate-100 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-300 border border-slate-200 rounded-full text-slate-600 transition shrink-0"
        >
          Waive $500 Fee (Escalated)
        </button>
        <button
          type="button"
          onClick={() => handleChipClick("Waive my $1,200 fee")}
          disabled={disabled}
          className="px-2.5 py-1 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 border border-slate-200 rounded-full text-slate-600 transition shrink-0"
        >
          Waive $1.2k Fee (Rejected)
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Amex Assistant (e.g. Waive my annual fee...)"
          disabled={disabled}
          className="flex-1 bg-slate-50 border border-slate-300 focus:border-amex-blue focus:bg-white focus:outline-none focus:ring-1 focus:ring-amex-blue text-sm rounded-lg px-3.5 py-2.5 text-slate-800 placeholder-slate-400 transition"
        />
        <button
          type="submit"
          disabled={disabled || !input.trim()}
          className="bg-amex-blue hover:bg-blue-700 text-white p-2.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm flex items-center justify-center shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
