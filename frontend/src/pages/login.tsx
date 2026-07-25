import React, { useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { loginUser } from "../services/api";
import { ShieldCheck, Lock, Mail, ArrowRight, Sparkles, UserCheck, ShieldAlert, Cpu } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setError(null);
    try {
      const res = await loginUser(email, password);
      const role = res.user.role;

      // Redirect based on RBAC role
      if (role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/");
      }
    } catch (err: any) {
      console.error("Login failed:", err);
      setError(err.response?.data?.detail || "Invalid email address or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setLoading(true);
    setError(null);
    try {
      const res = await loginUser(demoEmail, demoPass);
      const role = res.user.role;
      if (role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/");
      }
    } catch (err: any) {
      console.error("Quick login failed:", err);
      setError(err.response?.data?.detail || "Demo authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Enterprise Sign In — SentinelServicing</title>
        <meta name="description" content="American Express Enterprise AI Servicing Sign In" />
      </Head>

      <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-slate-100">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <div className="w-12 h-12 rounded-xl bg-amex-blue mx-auto flex items-center justify-center font-bold text-white text-xl shadow-lg mb-3">
            AX
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white flex items-center justify-center gap-2">
            SentinelServicing
            <span className="text-xs bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2 py-0.5 rounded-full font-medium">
              Enterprise RBAC
            </span>
          </h2>
          <p className="mt-1 text-xs text-blue-200/70">
            American Express Servicing & Risk Governance Platform
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
          <div className="bg-slate-800 border border-slate-700 py-8 px-6 shadow-2xl rounded-2xl sm:px-10">
            {error && (
              <div className="mb-4 bg-rose-900/40 border border-rose-700 text-rose-300 text-xs p-3 rounded-lg flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form className="space-y-4" onSubmit={handleLogin}>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Enterprise Email
                </label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@sentinelservicing.ai"
                    className="block w-full pl-9 pr-3 py-2 text-xs bg-slate-900/90 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-amex-blue"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Password
                </label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="block w-full pl-9 pr-3 py-2 text-xs bg-slate-900/90 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-amex-blue"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center text-slate-400">
                  <input type="checkbox" className="rounded bg-slate-900 border-slate-700 text-amex-blue mr-2" defaultChecked />
                  Remember Me
                </label>
                <a href="#" onClick={(e) => { e.preventDefault(); alert("Contact Admin for password reset."); }} className="text-amex-blue hover:underline">
                  Forgot Password?
                </a>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-amex-blue hover:bg-blue-600 text-white font-bold py-2.5 px-4 rounded-lg text-xs transition shadow flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? "Authenticating..." : "Sign In to SentinelServicing"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Demo Accounts Selection */}
            <div className="mt-6 pt-6 border-t border-slate-700">
              <span className="text-[11px] font-semibold text-slate-400 block mb-2.5 text-center flex items-center justify-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" /> Hackathon Demo 1-Click Role Login:
              </span>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickLogin("admin@sentinelservicing.ai", "AdminPassword123!")}
                  className="bg-purple-950/40 hover:bg-purple-900/60 border border-purple-700/50 p-2 rounded-lg text-left text-[11px] transition"
                >
                  <span className="font-bold text-purple-300 block">👑 System Admin</span>
                  <span className="text-[9px] text-purple-400 block">Full Governance Access</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin("senior@sentinelservicing.ai", "SeniorPassword123!")}
                  className="bg-amber-950/40 hover:bg-amber-900/60 border border-amber-700/50 p-2 rounded-lg text-left text-[11px] transition"
                >
                  <span className="font-bold text-amber-300 block">🛡️ Senior Agent</span>
                  <span className="text-[9px] text-amber-400 block">Override Authority</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin("agent@sentinelservicing.ai", "AgentPassword123!")}
                  className="bg-blue-950/40 hover:bg-blue-900/60 border border-blue-700/50 p-2 rounded-lg text-left text-[11px] transition"
                >
                  <span className="font-bold text-blue-300 block">🎧 Support Agent</span>
                  <span className="text-[9px] text-blue-400 block">Servicing Portal</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin("customer@sentinelservicing.ai", "CustomerPassword123!")}
                  className="bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-700/50 p-2 rounded-lg text-left text-[11px] transition"
                >
                  <span className="font-bold text-emerald-300 block">💳 Cardmember</span>
                  <span className="text-[9px] text-emerald-400 block">John Carter</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
