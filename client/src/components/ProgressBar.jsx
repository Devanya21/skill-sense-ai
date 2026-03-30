import React from "react";

const getColor = (score) => {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-yellow-400";
  if (score >= 40) return "bg-orange-400";
  return "bg-red-500";
};

const getTextColor = (score) => {
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-yellow-400";
  if (score >= 40) return "text-orange-400";
  return "text-red-400";
};

export default function ProgressBar({ score, readiness }) {
  const color = getColor(score);
  const textColor = getTextColor(score);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <span className="text-slate-400 text-sm font-medium uppercase tracking-wider">Skill Match Score</span>
        <span className={`text-3xl font-bold ${textColor}`}>{score}%</span>
      </div>

      <div className="w-full bg-slate-800 rounded-full h-4 overflow-hidden">
        <div
          className={`h-4 rounded-full transition-all duration-700 ease-out ${color}`}
          style={{ width: `${score}%` }}
          role="progressbar"
          aria-valuenow={score}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Skill match score: ${score}%`}
        />
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-slate-500 text-xs">0%</span>
        <span className={`tag ${textColor} bg-slate-800 border border-slate-700`}>
          {readiness}
        </span>
        <span className="text-slate-500 text-xs">100%</span>
      </div>
    </div>
  );
}
