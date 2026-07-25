import React from "react";
import { BarChart3 } from "lucide-react";

interface QuickStatisticsWidgetProps {
  totalRequests: number;
  approvedCount: number;
  escalatedCount: number;
  overrideCount: number;
}

export const QuickStatisticsWidget: React.FC<QuickStatisticsWidgetProps> = ({
  totalRequests,
  approvedCount,
  escalatedCount,
  overrideCount,
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex items-center space-x-2 pb-2.5 border-b border-slate-100 mb-3">
        <BarChart3 className="w-4 h-4 text-amex-blue" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Servicing Session Analytics
        </h3>
      </div>

      <div className="grid grid-cols-4 gap-2 text-center text-xs">
        <div className="bg-slate-50 p-2 rounded border border-slate-100">
          <span className="text-[10px] text-slate-400 font-medium block">Total</span>
          <span className="text-sm font-bold text-slate-800">{totalRequests}</span>
        </div>

        <div className="bg-emerald-50 p-2 rounded border border-emerald-100">
          <span className="text-[10px] text-emerald-600 font-medium block">Approved</span>
          <span className="text-sm font-bold text-emerald-700">{approvedCount}</span>
        </div>

        <div className="bg-amber-50 p-2 rounded border border-amber-100">
          <span className="text-[10px] text-amber-600 font-medium block">Escalated</span>
          <span className="text-sm font-bold text-amber-700">{escalatedCount}</span>
        </div>

        <div className="bg-blue-50 p-2 rounded border border-blue-100">
          <span className="text-[10px] text-blue-600 font-medium block">Overrides</span>
          <span className="text-sm font-bold text-blue-700">{overrideCount}</span>
        </div>
      </div>
    </div>
  );
};
