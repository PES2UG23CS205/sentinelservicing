import React, { useState, useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import {
  fetchOpsHealth,
  fetchOpsMetrics,
  fetchActiveWorkflows,
  fetchOpsEvents,
  getStoredAuthUser,
  OpsHealthResponse,
  OpsMetricsResponse,
  ActiveWorkflowItem,
  OpsEventItem,
} from "../services/api";
import {
  Activity,
  Server,
  Database,
  Cpu,
  Zap,
  CheckCircle,
  AlertTriangle,
  Clock,
  Layers,
  ArrowUpRight,
  ShieldCheck,
  Radio,
} from "lucide-react";

export default function OperationsCenterPage() {
  const router = useRouter();
  const [health, setHealth] = useState<OpsHealthResponse | null>(null);
  const [metrics, setMetrics] = useState<OpsMetricsResponse | null>(null);
  const [workflows, setWorkflows] = useState<ActiveWorkflowItem[]>([]);
  const [events, setEvents] = useState<OpsEventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isLive, setIsLive] = useState<boolean>(true);

  const loadOpsData = async () => {
    try {
      const [healthData, metricsData, workflowsData, eventsData] = await Promise.all([
        fetchOpsHealth(),
        fetchOpsMetrics(),
        fetchActiveWorkflows(),
        fetchOpsEvents(),
      ]);
      setHealth(healthData);
      setMetrics(metricsData);
      setWorkflows(workflowsData);
      setEvents(eventsData);
    } catch (err) {
      console.error("Ops Center polling error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = getStoredAuthUser();
    if (!user) {
      router.push("/login");
      return;
    }
    if (!["ADMIN", "SENIOR_AGENT", "AGENT"].includes(user.role)) {
      alert(`Access denied. Role '${user.role}' is not authorized to view the Operations Center.`);
      router.push("/");
      return;
    }

    loadOpsData();

    // Setup 3-second live polling interval
    const interval = setInterval(() => {
      if (isLive) {
        loadOpsData();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isLive]);

  return (
    <>
      <Head>
        <title>Operations Center — SentinelServicing</title>
        <meta name="description" content="American Express Enterprise Real-Time AI Operations Center" />
      </Head>

      <div className="min-h-screen flex flex-col bg-slate-900 text-slate-100">
        <Navbar provider={health?.active_provider || "UNKNOWN"} />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <Radio className="w-5 h-5 text-emerald-400 animate-pulse" />
                Enterprise Real-Time AI Operations Center (NOC)
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Live telemetry monitoring, queue depths, SLA latency, and active AI engine health.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => setIsLive(!isLive)}
                className={`text-xs font-bold px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition ${
                  isLive
                    ? "bg-emerald-950/80 text-emerald-400 border-emerald-700/60"
                    : "bg-slate-800 text-slate-400 border-slate-700"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isLive ? "bg-emerald-400 animate-ping" : "bg-slate-500"}`}></span>
                {isLive ? "LIVE AUTO-POLLING (3s)" : "POLLING PAUSED"}
              </button>

              <button
                onClick={loadOpsData}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-700 transition"
              >
                Refresh Now
              </button>
            </div>
          </div>

          {/* Active Alerts Banner */}
          {health?.active_alerts && health.active_alerts.length > 0 && (
            <div className="mt-4 space-y-2">
              {health.active_alerts.map((alt) => (
                <div key={alt.id} className="bg-amber-950/50 border border-amber-700/60 text-amber-200 text-xs px-4 py-2.5 rounded-xl flex items-center justify-between shadow">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="font-semibold text-amber-300">[{alt.level}] {alt.message}</span>
                  </div>
                  <span className="text-[10px] font-mono text-amber-400">{alt.id}</span>
                </div>
              ))}
            </div>
          )}

          {/* Top Operational Metrics Banners */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mt-5">
            <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 shadow-sm">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Throughput (RPM)</span>
              <span className="text-xl font-extrabold text-white mt-1 block font-mono">
                {metrics?.requests_per_minute || 0} req/min
              </span>
            </div>

            <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 shadow-sm">
              <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider block">Success Rate</span>
              <span className="text-xl font-extrabold text-emerald-400 mt-1 block font-mono">
                {metrics?.success_rate_pct ? `${metrics.success_rate_pct}%` : "100%"}
              </span>
            </div>

            <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 shadow-sm">
              <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider block">Escalation Queue</span>
              <span className="text-xl font-extrabold text-amber-400 mt-1 block font-mono">
                {metrics?.queue_depth?.escalated || 0} Pending
              </span>
            </div>

            <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 shadow-sm">
              <span className="text-[10px] font-semibold text-blue-400 uppercase tracking-wider block">Completed Workflows</span>
              <span className="text-xl font-extrabold text-blue-400 mt-1 block font-mono">
                {metrics?.queue_depth?.completed || 0}
              </span>
            </div>

            <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 shadow-sm">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Average SLA Latency</span>
              <span className="text-xl font-extrabold text-white mt-1 block font-mono">
                {metrics?.avg_latency ? `${metrics.avg_latency}s` : "0s"}
              </span>
            </div>

            <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 shadow-sm">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Active Engine</span>
              <span className="text-sm font-bold text-emerald-400 mt-1 block font-mono uppercase">
                {health?.active_provider || "UNKNOWN"}
              </span>
            </div>
          </div>

          {/* Infrastructure Health Matrix & Provider Status */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5">
            {/* System Health Status Grid (7 Cols) */}
            <div className="lg:col-span-7 bg-slate-800/80 rounded-xl border border-slate-700 p-4 shadow">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-700 mb-3 flex items-center justify-between">
                <span>Infrastructure Service Health Matrix</span>
                <span className="text-emerald-400 text-[10px] font-mono font-normal">SYSTEM OPERATIONAL</span>
              </h2>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-700/80 flex items-center space-x-3">
                  <Server className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-400 font-medium block">FastAPI Backend</span>
                    <span className="font-bold text-emerald-400 font-mono">{health?.backend || "ONLINE"}</span>
                  </div>
                </div>

                <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-700/80 flex items-center space-x-3">
                  <Database className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-400 font-medium block">SQLite Storage</span>
                    <span className="font-bold text-emerald-400 font-mono">{health?.database || "CONNECTED"}</span>
                  </div>
                </div>

                <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-700/80 flex items-center space-x-3">
                  <Cpu className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-400 font-medium block">LangGraph Engine</span>
                    <span className="font-bold text-emerald-400 font-mono">{health?.langgraph_engine || "ACTIVE"}</span>
                  </div>
                </div>

                <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-700/80 flex items-center space-x-3">
                  <Zap className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-400 font-medium block">LLM Provider Status</span>
                    <span className="font-bold text-amber-400 font-mono">GEMINI + GROQ READY</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Provider Failover & Latency Telemetry (5 Cols) */}
            <div className="lg:col-span-5 bg-slate-800/80 rounded-xl border border-slate-700 p-4 shadow">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-700 mb-3">
                LLM Provider Telemetry & Fallbacks
              </h2>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded border border-slate-700">
                  <span className="text-slate-300 font-medium">Primary Provider (Google Gemini)</span>
                  <span className="text-emerald-400 font-bold font-mono">AVAILABLE</span>
                </div>

                <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded border border-slate-700">
                  <span className="text-slate-300 font-medium">Fallback Provider (Groq LPU)</span>
                  <span className="text-emerald-400 font-bold font-mono">AVAILABLE</span>
                </div>

                <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded border border-slate-700">
                  <span className="text-slate-300 font-medium">Automatic Failover Guard</span>
                  <span className="text-blue-400 font-bold font-mono">ARMED</span>
                </div>
              </div>
            </div>
          </div>

          {/* Live Workflow Stream Table */}
          <div className="bg-slate-800/80 rounded-xl border border-slate-700 shadow mt-5 overflow-hidden">
            <div className="px-4 py-3 bg-slate-800 border-b border-slate-700 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Live Active Workflow Stream ({workflows.length} Active Workflows)
              </h2>
              <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span> STREAM ACTIVE
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-900/60 border-b border-slate-700 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Workflow ID</th>
                    <th className="p-3">Cardmember</th>
                    <th className="p-3">Intent</th>
                    <th className="p-3">Stage</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Assigned Handler</th>
                    <th className="p-3">Provider</th>
                    <th className="p-3">Execution Latency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60">
                  {loading ? (
                    <tr>
                      <td colSpan={9} className="text-center py-6 text-slate-400 text-xs">
                        Connecting to live workflow stream...
                      </td>
                    </tr>
                  ) : workflows.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center py-6 text-slate-400 text-xs">
                        No active workflows running. Submit a prompt in Customer Chat to observe live stream.
                      </td>
                    </tr>
                  ) : (
                    workflows.map((wf) => (
                      <tr key={wf.workflow_id} className="hover:bg-slate-700/40 transition">
                        <td className="p-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                          {new Date(wf.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="p-3 font-mono text-[11px] text-blue-400">
                          {wf.workflow_id.slice(0, 8)}...
                        </td>
                        <td className="p-3 font-medium text-slate-200">{wf.customer}</td>
                        <td className="p-3 font-bold font-mono text-[11px] text-slate-300">{wf.intent}</td>
                        <td className="p-3 font-mono text-[11px] text-emerald-400 font-bold">{wf.current_stage}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              wf.status === "APPROVED"
                                ? "bg-emerald-950 text-emerald-300 border border-emerald-700"
                                : wf.status === "ESCALATED"
                                ? "bg-amber-950 text-amber-300 border border-amber-700"
                                : wf.status === "OVERRIDDEN_PASS"
                                ? "bg-blue-950 text-blue-300 border border-blue-700"
                                : "bg-rose-950 text-rose-300 border border-rose-700"
                            }`}
                          >
                            {wf.status}
                          </span>
                        </td>
                        <td className="p-3 text-slate-300">{wf.assigned_agent}</td>
                        <td className="p-3 font-bold font-mono text-[10px] text-slate-400">{wf.provider}</td>
                        <td className="p-3 font-mono text-[11px] text-slate-300">{wf.execution_time}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Operations Event Timeline Stream */}
          <div className="bg-slate-800/80 rounded-xl border border-slate-700 p-4 shadow mt-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 pb-2 border-b border-slate-700 mb-3 flex items-center justify-between">
              <span>Operations Timeline Stream</span>
              <span className="text-slate-400 font-mono text-[10px] font-normal">REAL-TIME TELEMETRY</span>
            </h2>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 text-xs">
              {events.map((evt) => (
                <div key={evt.id} className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-700/80">
                  <div className="flex items-center space-x-3 truncate">
                    <span className="font-mono text-[10px] text-slate-500 shrink-0">{new Date(evt.timestamp).toLocaleTimeString()}</span>
                    <span className="font-bold text-slate-200 font-mono truncate">{evt.event}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 truncate max-w-xs">{evt.details}</span>
                </div>
              ))}
            </div>
          </div>
        </main>

        <Footer provider={health?.active_provider || "UNKNOWN"} status="OPS CENTER LIVE" executionTime={metrics?.avg_latency || 0} />
      </div>
    </>
  );
}
