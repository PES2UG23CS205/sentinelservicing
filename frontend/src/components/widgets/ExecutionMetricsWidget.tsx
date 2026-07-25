import React from "react";
import { Clock, Cpu, CheckCircle } from "lucide-react";
import { WorkflowResponse } from "../../services/api";

interface ExecutionMetricsWidgetProps {
  workflow: WorkflowResponse | null;
  provider: string;
}

export const ExecutionMetricsWidget: React.FC<ExecutionMetricsWidgetProps> = ({ workflow, provider }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <Clock className="w-4 h-4 text-amber-500" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Real-Time Execution Metrics
          </h3>
        </div>
        <span className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1">
          <CheckCircle className="w-3 h-3" /> Live Telemetry
        </span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="bg-slate-50 p-2 rounded border border-slate-100">
          <span className="text-[10px] text-slate-400 font-medium block">Total Latency</span>
          <span className="text-sm font-bold text-slate-800">
            {workflow ? `${workflow.execution_time.toFixed(3)}s` : "0.000s"}
          </span>
        </div>

        <div className="bg-slate-50 p-2 rounded border border-slate-100">
          <span className="text-[10px] text-slate-400 font-medium block">AI Engine</span>
          <span className="text-xs font-bold text-amex-blue uppercase">
            {(workflow?.llm_provider || provider || "UNKNOWN").toUpperCase()}
          </span>
        </div>

        <div className="bg-slate-50 p-2 rounded border border-slate-100">
          <span className="text-[10px] text-slate-400 font-medium block">Graph Nodes</span>
          <span className="text-sm font-bold text-slate-800">5 Executed</span>
        </div>
      </div>
    </div>
  );
};
