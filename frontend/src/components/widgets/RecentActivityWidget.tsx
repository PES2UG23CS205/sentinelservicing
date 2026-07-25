import React from "react";
import { History, ArrowRight } from "lucide-react";

export interface ActivityItem {
  id: string;
  time: string;
  title: string;
  type: "APPROVED" | "ESCALATED" | "OVERRIDE" | "INFO";
}

export const RecentActivityWidget: React.FC<{ activities: ActivityItem[] }> = ({ activities }) => {
  if (activities.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex items-center space-x-2 pb-2.5 border-b border-slate-100 mb-2.5">
        <History className="w-4 h-4 text-slate-500" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Live Workflow Event Stream
        </h3>
      </div>

      <div className="space-y-2 max-h-36 overflow-y-auto text-xs pr-1">
        {activities.map((act) => (
          <div key={act.id} className="flex items-center justify-between p-1.5 rounded bg-slate-50 border border-slate-100">
            <div className="flex items-center space-x-2 truncate">
              <span className="text-[10px] text-slate-400 font-mono shrink-0">{act.time}</span>
              <span className="font-medium text-slate-700 truncate">{act.title}</span>
            </div>

            <span
              className={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                act.type === "APPROVED"
                  ? "bg-emerald-100 text-emerald-700"
                  : act.type === "ESCALATED"
                  ? "bg-amber-100 text-amber-700"
                  : act.type === "OVERRIDE"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-slate-200 text-slate-600"
              }`}
            >
              {act.type}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
