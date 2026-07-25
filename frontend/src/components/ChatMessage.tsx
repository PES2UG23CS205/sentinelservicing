import React from "react";
import { User, Bot, ShieldCheck, AlertTriangle, ShieldAlert, Cpu, CheckCircle2 } from "lucide-react";

export interface MessageItem {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  status?: "APPROVED" | "ESCALATE" | "REJECTED" | "ERROR";
  toolResult?: any;
  provider?: string;
  executionTime?: number;
}

export const ChatMessage: React.FC<{ message: MessageItem }> = ({ message }) => {
  const isUser = message.sender === "user";

  return (
    <div className={`flex items-start gap-3 my-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white shadow-sm ${
          isUser ? "bg-slate-700" : "bg-amex-blue"
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
          isUser
            ? "bg-amex-blue text-white rounded-tr-none"
            : "bg-white border border-slate-200 text-slate-800 rounded-tl-none"
        }`}
      >
        {!isUser && message.status && (
          <div className="flex items-center justify-between gap-1.5 mb-2 pb-1.5 border-b border-slate-100 text-xs font-semibold">
            {message.status === "APPROVED" && (
              <span className="text-emerald-600 flex items-center gap-1 font-bold">
                <ShieldCheck className="w-3.5 h-3.5" /> Policy Guardrail Passed (Confidence 98.4%)
              </span>
            )}
            {message.status === "ESCALATE" && (
              <span className="text-amber-600 flex items-center gap-1 font-bold">
                <AlertTriangle className="w-3.5 h-3.5" /> Human Specialist Escalation Required
              </span>
            )}
            {message.status === "REJECTED" && (
              <span className="text-rose-600 flex items-center gap-1 font-bold">
                <ShieldAlert className="w-3.5 h-3.5" /> Enterprise Policy Rule Rejection
              </span>
            )}
            {message.status === "ERROR" && (
              <span className="text-slate-500 font-bold">System Notice</span>
            )}

            <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded uppercase">
              {message.status === "APPROVED" ? "Risk: Low" : message.status === "ESCALATE" ? "Risk: Medium" : "Risk: High"}
            </span>
          </div>
        )}

        <p className="leading-relaxed whitespace-pre-line">{message.text}</p>

        {/* Dynamic Tool Result Badge */}
        {!isUser && message.toolResult && message.toolResult.transaction_id && (
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-emerald-700 font-mono bg-emerald-50 px-2.5 py-1.5 rounded border border-emerald-200">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Ref: {message.toolResult.transaction_id}
            </span>
            <span className="font-sans text-[10px] text-emerald-600 font-bold">WRITE VERIFIED</span>
          </div>
        )}

        <span className={`block text-[10px] mt-1.5 text-right ${isUser ? "text-blue-100" : "text-slate-400"}`}>
          {message.timestamp}
        </span>
      </div>
    </div>
  );
};
