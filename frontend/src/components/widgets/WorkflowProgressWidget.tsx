import React from "react";
import { CheckCircle2, Circle, ArrowRight, Activity } from "lucide-react";
import { WorkflowResponse } from "../../services/api";

export const WorkflowProgressWidget: React.FC<{ workflow: WorkflowResponse | null; loading: boolean }> = ({
  workflow,
  loading,
}) => {
  const isComplete = !!workflow && !loading;
  const isApproved = workflow?.workflow_status === "APPROVED";
  const isEscalated = workflow?.workflow_status === "ESCALATE";

  const steps = [
    { name: "Intent", status: loading ? "current" : isComplete ? "completed" : "pending" },
    { name: "Policy Guard", status: loading ? "pending" : isComplete ? "completed" : "pending" },
    {
      name: isEscalated ? "Escalation Digest" : "Tool Execution",
      status: loading ? "pending" : isComplete ? "completed" : "pending",
    },
    { name: "AI Response", status: loading ? "pending" : isComplete ? "completed" : "pending" },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <Activity className="w-4 h-4 text-amex-blue" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            LangGraph Execution Progress
          </h3>
        </div>
        <span className="text-[10px] font-semibold text-slate-400">
          {loading ? "EXECUTING..." : isComplete ? "FINISHED" : "IDLE"}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-4 gap-1 items-center text-center">
        {steps.map((step, idx) => (
          <div key={idx} className="flex flex-col items-center">
            <div className="flex items-center justify-center w-6 h-6 rounded-full mb-1">
              {step.status === "completed" ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              ) : step.status === "current" ? (
                <div className="w-4 h-4 border-2 border-amex-blue border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Circle className="w-4 h-4 text-slate-300" />
              )}
            </div>
            <span className="text-[10px] font-medium text-slate-600 truncate w-full">{step.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
