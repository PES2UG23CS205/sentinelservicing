import React from "react";
import { Server, Database, GitBranch, Cpu } from "lucide-react";

export const SystemHealthWidget: React.FC<{ isOnline: boolean; provider: string }> = ({ isOnline, provider }) => {
  const items = [
    { label: "FastAPI Backend", icon: Server, status: isOnline ? "Healthy" : "Offline", color: isOnline ? "text-emerald-500" : "text-rose-500" },
    { label: "SQLite Database", icon: Database, status: isOnline ? "Connected" : "Offline", color: isOnline ? "text-emerald-500" : "text-rose-500" },
    { label: "LangGraph Engine", icon: GitBranch, status: "Active", color: "text-emerald-500" },
    { label: `LLM (${provider.toUpperCase()})`, icon: Cpu, status: "Operational", color: "text-emerald-500" },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="pb-2.5 border-b border-slate-100 mb-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          System Infrastructure Health
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        {items.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="flex items-center space-x-2 bg-slate-50 p-2 rounded border border-slate-100">
              <Icon className={`w-3.5 h-3.5 ${item.color}`} />
              <div className="truncate">
                <span className="text-[10px] text-slate-400 block truncate">{item.label}</span>
                <span className={`font-semibold text-[11px] ${item.color}`}>{item.status}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
