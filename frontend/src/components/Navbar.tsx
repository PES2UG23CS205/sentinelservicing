import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ShieldCheck, Cpu, LayoutDashboard, MessageSquare, LogOut, User as UserIcon, Activity } from "lucide-react";
import { getStoredAuthUser, logoutUser, UserProfile } from "../services/api";

interface NavbarProps {
  provider?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ provider = "UNKNOWN" }) => {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    setUser(getStoredAuthUser());
  }, [router.pathname]);

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    router.push("/login");
  };

  const displayProvider = (provider || "UNKNOWN").toUpperCase();

  const isHome = router.pathname === "/";
  const isOps = router.pathname === "/ops";
  const isAdmin = router.pathname === "/admin";

  const isStaff = user && ["ADMIN", "SENIOR_AGENT", "AGENT"].includes(user.role);
  const isAdminOrSenior = user && ["ADMIN", "SENIOR_AGENT"].includes(user.role);

  return (
    <header className="bg-amex-dark text-white border-b border-blue-900 shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-9 h-9 rounded-lg bg-amex-blue flex items-center justify-center font-bold text-white shadow group-hover:bg-blue-600 transition">
              AX
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                SentinelServicing
                <span className="text-xs bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2 py-0.5 rounded-full font-medium">
                  Enterprise AI
                </span>
              </h1>
              <p className="text-xs text-blue-200/70">
                American Express Servicing & Risk Governance Platform
              </p>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 pl-4 border-l border-slate-700">
            <Link
              href="/"
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                isHome
                  ? "bg-amex-blue text-white shadow-sm"
                  : "text-slate-300 hover:text-white hover:bg-slate-800"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Customer Chat</span>
            </Link>

            {/* Operations Center Link */}
            {isStaff && (
              <Link
                href="/ops"
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                  isOps
                    ? "bg-amex-blue text-white shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                }`}
              >
                <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span>Ops Center</span>
              </Link>
            )}

            {/* Admin Audit Dashboard link */}
            {isAdminOrSenior && (
              <Link
                href="/admin"
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                  isAdmin
                    ? "bg-amex-blue text-white shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Audit & Governance</span>
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center space-x-3">
          <div className="hidden lg:flex items-center space-x-2 text-xs bg-slate-800/80 px-3 py-1.5 rounded-md border border-slate-700">
            <Cpu className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-300">Active Engine:</span>
            <span className="font-semibold text-emerald-400 uppercase">
              LANGGRAPH + {displayProvider}
            </span>
          </div>

          {/* User RBAC Profile Badge & Logout */}
          {user ? (
            <div className="flex items-center space-x-2 bg-slate-800/90 border border-slate-700 pl-2.5 pr-1.5 py-1 rounded-lg">
              <div className="flex flex-col text-right">
                <span className="text-xs font-bold text-white truncate max-w-[120px]">
                  {user.full_name}
                </span>
                <span
                  className={`text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded w-max self-end ${
                    user.role === "ADMIN"
                      ? "bg-purple-900 text-purple-200"
                      : user.role === "SENIOR_AGENT"
                      ? "bg-amber-900 text-amber-200"
                      : user.role === "AGENT"
                      ? "bg-blue-900 text-blue-200"
                      : "bg-emerald-900 text-emerald-200"
                  }`}
                >
                  {user.role}
                </span>
              </div>

              <button
                onClick={handleLogout}
                title="Sign Out"
                className="p-1.5 hover:bg-slate-700 text-slate-400 hover:text-rose-400 rounded transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="bg-amex-blue hover:bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-md transition shadow flex items-center gap-1"
            >
              <UserIcon className="w-3.5 h-3.5" /> Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
