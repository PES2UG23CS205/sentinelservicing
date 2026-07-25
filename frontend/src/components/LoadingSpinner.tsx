import React from "react";

export const LoadingSpinner: React.FC<{ label?: string }> = ({ label = "AI Evaluating Policy Engine..." }) => {
  return (
    <div className="flex items-center space-x-3 p-3 bg-blue-50/70 border border-blue-100 rounded-lg text-xs text-amex-blue">
      <div className="w-4 h-4 border-2 border-amex-blue border-t-transparent rounded-full animate-spin"></div>
      <span className="font-medium animate-pulse">{label}</span>
    </div>
  );
};
