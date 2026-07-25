import React from "react";
import { ShieldCheck, AlertTriangle, XCircle, Info } from "lucide-react";
import { WorkflowResponse } from "../services/api";

export const PolicyDecisionCard: React.FC<{ workflow: WorkflowResponse | null }> = ({ workflow }) => {
  if (!workflow) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm text-center py-6 text-slate-400">
        <Info className="w-5 h-5 mx-auto mb-1.5 text-slate-300" />
        <p className="text-xs font-medium">Policy Engine Idle</p>
        <p className="text-[11px] text-slate-400">Send a prompt to evaluate business rules</p>
      </div>
    );
  }

  const { policy_result, workflow_status } = workflow;
  const isApproved = workflow_status === "APPROVED";
  const isEscalated = workflow_status === "ESCALATE";

  return (
    <div
      className={`rounded-xl border p-4 shadow-sm transition ${
        isApproved
          ? "bg-emerald-50/60 border-emerald-200"
          : isEscalated
          ? "bg-amber-50/60 border-amber-200"
          : "bg-slate-50 border-slate-200"
      }`}
    >
      <div className="flex items-center justify-between pb-2.5 border-b border-black/5">
        <div className="flex items-center space-x-2">
          {isApproved && <ShieldCheck className="w-4 h-4 text-emerald-600" />}
          {isEscalated && <AlertTriangle className="w-4 h-4 text-amber-600" />}
          {!isApproved && !isEscalated && <XCircle className="w-4 h-4 text-slate-500" />}

          <h3
            className={`text-xs font-bold uppercase tracking-wider ${
              isApproved
                ? "text-emerald-800"
                : isEscalated
                ? "text-amber-800"
                : "text-slate-700"
            }`}
          >
            Policy Engine Decision
          </h3>
        </div>

        <span
          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wider ${
            isApproved
              ? "bg-emerald-600 text-white"
              : isEscalated
              ? "bg-amber-500 text-white"
              : "bg-slate-600 text-white"
          }`}
        >
          {workflow_status}
        </span>
      </div>

      <div className="mt-3 space-y-2 text-xs">
        <div>
          <span className="text-slate-400 font-medium text-[11px] block">Rule Evaluated</span>
          <span className="font-semibold text-slate-800 font-mono">{policy_result.rule || "N/A"}</span>
        </div>

        <div>
          <span className="text-slate-400 font-medium text-[11px] block">Decision Reason</span>
          <p className="text-slate-700 font-medium leading-normal">{policy_result.reason}</p>
        </div>
      </div>
    </div>
  );
};
