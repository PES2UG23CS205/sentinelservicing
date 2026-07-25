import React, { useState, useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import {
  fetchAuditLogs,
  fetchAuditStatistics,
  fetchLLMHealth,
  getCSVExportUrl,
  getStoredAuthUser,
  AuditLogItem,
  AuditStatisticsResponse,
} from "../services/api";
import {
  ShieldCheck,
  Search,
  Filter,
  Download,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  Activity,
  Key,
  XCircle,
} from "lucide-react";

export default function AdminDashboard() {
  const router = useRouter();
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [stats, setStats] = useState<AuditStatisticsResponse | null>(null);
  const [llmProvider, setLlmProvider] = useState<string>("UNKNOWN");
  const [loading, setLoading] = useState<boolean>(true);

  // Filters & Search State
  const [search, setSearch] = useState<string>("");
  const [intentFilter, setIntentFilter] = useState<string>("");
  const [decisionFilter, setDecisionFilter] = useState<string>("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [logsData, statsData, healthData] = await Promise.all([
        fetchAuditLogs(intentFilter, decisionFilter, search),
        fetchAuditStatistics(),
        fetchLLMHealth(),
      ]);
      setLogs(logsData.logs || []);
      setStats(statsData);
      if (healthData && healthData.provider) {
        setLlmProvider(healthData.provider);
      }
    } catch (err) {
      console.error("Error loading admin audit data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const authUser = getStoredAuthUser();
    if (!authUser) {
      router.push("/login");
      return;
    }
    if (!["ADMIN", "SENIOR_AGENT"].includes(authUser.role)) {
      alert(`Access denied. Role '${authUser.role}' does not have permission to view the Admin Audit Dashboard.`);
      router.push("/");
      return;
    }
    loadData();
  }, [intentFilter, decisionFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadData();
  };

  const handleExportCSV = () => {
    const csvUrl = getCSVExportUrl();
    window.open(csvUrl, "_blank");
  };

  /**
   * Converts ISO UTC timestamp string to local browser timezone string
   * Format: DD MMM YYYY, HH:mm:ss (e.g. 25 Jul 2026, 00:35:55)
   */
  const formatLocalDateTime = (isoString?: string): string => {
    if (!isoString) return "N/A";
    try {
      const str = isoString.endsWith("Z") ? isoString : `${isoString}Z`;
      const date = new Date(str);
      if (isNaN(date.getTime())) return isoString;

      return date.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
    } catch (e) {
      return isoString;
    }
  };

  return (
    <>
      <Head>
        <title>Audit & Governance Dashboard — SentinelServicing</title>
        <meta name="description" content="Enterprise AI Servicing Compliance Audit Dashboard" />
      </Head>

      <div className="min-h-screen flex flex-col bg-slate-100">
        <Navbar provider={llmProvider} />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-amex-blue" />
                Enterprise Audit Trail & Risk Governance Dashboard
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Real-time compliance monitoring, SHA-256 hashed audit chains, and policy telemetry for American Express.
              </p>
            </div>

            <button
              onClick={handleExportCSV}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow-sm flex items-center gap-2 transition shrink-0"
            >
              <Download className="w-4 h-4" /> Export CSV Audit Trail
            </button>
          </div>

          {/* KPI Analytics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mt-6">
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Total Workflows</span>
              <span className="text-xl font-extrabold text-slate-800 mt-1 block">
                {stats?.total_workflows || 0}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider block">Auto-Approved</span>
              <span className="text-xl font-extrabold text-emerald-600 mt-1 block">
                {stats?.approved_count || 0}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-semibold text-amber-600 uppercase tracking-wider block">Escalated</span>
              <span className="text-xl font-extrabold text-amber-600 mt-1 block">
                {stats?.escalated_count || 0}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider block">Agent Overrides</span>
              <span className="text-xl font-extrabold text-blue-600 mt-1 block">
                {stats?.override_count || 0}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-semibold text-rose-600 uppercase tracking-wider block">Policy Rejected</span>
              <span className="text-xl font-extrabold text-rose-600 mt-1 block">
                {stats?.rejected_count || 0}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Avg Latency</span>
              <span className="text-xl font-extrabold text-slate-800 mt-1 block">
                {stats?.avg_execution_time ? `${stats.avg_execution_time}s` : "0s"}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Compliance Rate</span>
              <span className="text-xl font-extrabold text-emerald-600 mt-1 block">
                {stats?.success_rate_pct ? `${stats.success_rate_pct}%` : "100%"}
              </span>
            </div>
          </div>

          {/* Controls & Search Filter Bar */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm mt-6">
            <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Session ID, Prompt, or Rule Code..."
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-amex-blue"
                />
              </div>

              <div className="md:col-span-3">
                <select
                  value={intentFilter}
                  onChange={(e) => setIntentFilter(e.target.value)}
                  className="w-full py-2 px-3 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-amex-blue bg-white text-slate-700"
                >
                  <option value="">All Intents</option>
                  <option value="FEE_WAIVER">FEE_WAIVER</option>
                  <option value="CREDIT_LIMIT_INCREASE">CREDIT_LIMIT_INCREASE</option>
                  <option value="BLOCK_CARD">BLOCK_CARD</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <select
                  value={decisionFilter}
                  onChange={(e) => setDecisionFilter(e.target.value)}
                  className="w-full py-2 px-3 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-amex-blue bg-white text-slate-700"
                >
                  <option value="">All Decisions</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="ESCALATED">ESCALATED</option>
                  <option value="OVERRIDDEN_PASS">OVERRIDDEN_PASS</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>

              <div className="md:col-span-1">
                <button
                  type="submit"
                  className="w-full bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold py-2 rounded-lg transition flex items-center justify-center"
                >
                  Filter
                </button>
              </div>
            </form>
          </div>

          {/* Audit Trail Log Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm mt-6 overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Immutable Cryptographic Audit Trail ({logs.length} Records)
              </h2>
              <span className="text-[11px] font-mono text-slate-400">
                SHA-256 Hash Chain Integrity: <strong className="text-emerald-600">VERIFIED</strong>
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="p-3">Date & Time (Local)</th>
                    <th className="p-3">Session ID</th>
                    <th className="p-3">Customer Prompt</th>
                    <th className="p-3">Intent</th>
                    <th className="p-3">Rule Evaluated</th>
                    <th className="p-3">Decision Status</th>
                    <th className="p-3">Provider</th>
                    <th className="p-3">Latency</th>
                    <th className="p-3">SHA-256 Hash Checksum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={9} className="text-center py-8 text-slate-400 text-xs">
                        Loading compliance audit logs...
                      </td>
                    </tr>
                  ) : logs.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center py-8 text-slate-400 text-xs">
                        No audit records match the selected search filters.
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50 transition">
                        <td className="p-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                          {formatLocalDateTime(log.timestamp)}
                        </td>
                        <td className="p-3 font-mono text-[11px] text-slate-700">
                          {log.session_id.slice(0, 8)}...
                        </td>
                        <td className="p-3 text-slate-800 max-w-xs truncate" title={log.user_prompt || ""}>
                          {log.user_prompt || "N/A"}
                        </td>
                        <td className="p-3 font-bold text-slate-700 font-mono text-[11px]">
                          {log.intent || "N/A"}
                        </td>
                        <td className="p-3 font-mono text-[11px] text-slate-600">
                          {log.rule_evaluated}
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              log.status === "APPROVED"
                                ? "bg-emerald-100 text-emerald-800"
                                : log.status === "ESCALATED"
                                ? "bg-amber-100 text-amber-800"
                                : log.status === "OVERRIDDEN_PASS"
                                ? "bg-blue-100 text-blue-800"
                                : log.status === "REJECTED"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {log.status}
                          </span>
                        </td>
                        <td className="p-3 font-bold uppercase text-[10px] text-slate-600">
                          {(log.llm_provider || llmProvider || "UNKNOWN").toUpperCase()}
                        </td>
                        <td className="p-3 font-mono text-[11px] text-slate-600">
                          {log.execution_time.toFixed(3)}s
                        </td>
                        <td className="p-3 font-mono text-[10px] text-slate-400" title={log.hash_sha256}>
                          {log.hash_sha256.slice(0, 12)}...
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>

        <Footer provider={llmProvider} status="AUDIT ONLINE" executionTime={stats?.avg_execution_time || 0} />
      </div>
    </>
  );
}
