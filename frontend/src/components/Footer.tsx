import React from "react";
import { Clock, Database, Layers } from "lucide-react";

interface FooterProps {
  status?: string;
  provider?: string;
  executionTime?: number;
}

export const Footer: React.FC<FooterProps> = ({
  status = "READY",
  provider = "UNKNOWN",
  executionTime = 0,
}) => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-xs py-3 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-medium text-slate-300">System Status:</span>
            <span className="uppercase text-emerald-400 font-semibold">{status}</span>
          </div>

          <div className="flex items-center space-x-1.5 text-slate-400">
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            <span>Provider:</span>
            <span className="text-slate-200 font-medium uppercase">{provider}</span>
          </div>

          <div className="flex items-center space-x-1.5 text-slate-400">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Latency:</span>
            <span className="text-slate-200 font-medium">{executionTime.toFixed(3)}s</span>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-slate-500">
          <Database className="w-3.5 h-3.5" />
          <span>Amex Campus Challenge Hackathon 2026</span>
        </div>
      </div>
    </footer>
  );
};
