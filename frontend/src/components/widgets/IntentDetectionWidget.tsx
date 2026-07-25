import React from "react";
import { Target, Zap } from "lucide-react";
import { WorkflowResponse } from "../../services/api";

export const IntentDetectionWidget: React.FC<{ workflow: WorkflowResponse | null }> = ({ workflow }) => {
  if (!workflow) return null;

  const { intent, entities } = workflow;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <Target className="w-4 h-4 text-amex-blue" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Detected Intent & Parameters
          </h3>
        </div>
        <span className="text-[10px] font-semibold bg-blue-50 text-amex-blue border border-blue-200 px-2 py-0.5 rounded-full flex items-center gap-1">
          <Zap className="w-3 h-3 text-amber-500" /> 98% Confidence
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
        <div className="bg-slate-50 p-2 rounded border border-slate-100">
          <span className="text-[10px] font-medium text-slate-400 block">Intent Category</span>
          <span className="font-bold text-slate-800 font-mono">{intent || "UNKNOWN"}</span>
        </div>

        <div className="bg-slate-50 p-2 rounded border border-slate-100">
          <span className="text-[10px] font-medium text-slate-400 block">Extracted Entities</span>
          <span className="font-bold text-slate-800 font-mono">
            {Object.keys(entities).length > 0 ? JSON.stringify(entities) : "None"}
          </span>
        </div>
      </div>
    </div>
  );
};
