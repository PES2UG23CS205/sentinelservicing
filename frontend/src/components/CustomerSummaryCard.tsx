import React from "react";
import { CreditCard, UserCheck, Shield, DollarSign } from "lucide-react";
import { AccountSummary } from "../services/api";

export const CustomerSummaryCard: React.FC<{ account: AccountSummary | null }> = ({ account }) => {
  if (!account) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm animate-pulse">
        <div className="h-4 bg-slate-200 rounded w-1/3 mb-3"></div>
        <div className="h-8 bg-slate-100 rounded mb-2"></div>
      </div>
    );
  }

  const isBlocked = account.card_status === "BLOCKED";

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <CreditCard className="w-4 h-4 text-amex-blue" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Cardmember Profile
          </h3>
        </div>
        <span
          className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${
            isBlocked
              ? "bg-rose-50 text-rose-700 border-rose-200"
              : "bg-emerald-50 text-emerald-700 border-emerald-200"
          }`}
        >
          {account.card_status}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-800">{account.name}</h2>
          <p className="text-xs text-slate-400">{account.email}</p>
        </div>
        <span className="bg-amex-dark text-white text-xs font-bold px-3 py-1 rounded-md tracking-wider">
          {account.card_tier.toUpperCase()}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-slate-100">
        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
          <span className="text-[11px] text-slate-400 font-medium block">Current Balance</span>
          <span className="text-sm font-bold text-slate-800">${account.current_balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>

        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
          <span className="text-[11px] text-slate-400 font-medium block">Credit Limit</span>
          <span className="text-sm font-bold text-slate-800">${account.credit_limit.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>
      </div>
    </div>
  );
};
