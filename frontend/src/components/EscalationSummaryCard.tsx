import React, { useState } from "react";
import { ArrowRight, ShieldAlert, Loader2 } from "lucide-react";
import { WorkflowResponse } from "../services/api";

interface EscalationSummaryCardProps {
  workflow: WorkflowResponse | null;
  onOverride?: (summary: any) => Promise<void>;
}

export const EscalationSummaryCard: React.FC<EscalationSummaryCardProps> = ({ workflow, onOverride }) => {
  const [loading, setLoading] = useState(false);

  if (!workflow || workflow.workflow_status !== "ESCALATE" || !workflow.escalation_summary) {
    return null;
  }

  const { summary } = workflow.escalation_summary;

  const handleApproveClick = async () => {
    if (!onOverride || loading) return;
    setLoading(true);
    try {
      await onOverride({
        session_id: summary.session_id || workflow.session_id,
        intent: summary.intent,
        entities: summary.entities,
        user_id: workflow.user_id,
      });
    } catch (err) {
      console.error("Override error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-amber-500/10 border-2 border-amber-500/30 rounded-xl p-4 shadow-sm animate-fade-in">
      <div className="flex items-center justify-between pb-2.5 border-b border-amber-500/20">
        <div className="flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-amber-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900">
            3-Second Human Agent Briefing Digest
          </h3>
        </div>
        <span className="text-[10px] font-bold bg-amber-500 text-white px-2 py-0.5 rounded">
          HANDOFF READY
        </span>
      </div>

      <div className="mt-3 space-y-2 text-xs text-slate-700">
        <div>
          <span className="text-[11px] font-semibold text-amber-900 block">Customer Intent</span>
          <span className="font-mono bg-white/70 px-2 py-0.5 rounded border border-amber-200 inline-block mt-0.5">
            {summary.intent} ({JSON.stringify(summary.entities)})
          </span>
        </div>

        <div>
          <span className="text-[11px] font-semibold text-amber-900 block">Escalation Trigger Reason</span>
          <p className="bg-white/70 p-2 rounded border border-amber-200 mt-0.5 font-medium leading-relaxed">
            {summary.reason}
          </p>
        </div>

        <div>
          <span className="text-[11px] font-semibold text-amber-900 block">Recommended Action</span>
          <div className="flex items-center justify-between bg-white p-2 rounded border border-amber-300 mt-0.5">
            <span className="font-semibold text-amber-900">{summary.recommended_action}</span>
            <button
              type="button"
              onClick={handleApproveClick}
              disabled={loading}
              className="bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold px-3 py-1.5 rounded shadow-sm flex items-center gap-1.5 transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Executing...
                </>
              ) : (
                <>
                  1-Click Approve Override <ArrowRight className="w-3 h-3" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
