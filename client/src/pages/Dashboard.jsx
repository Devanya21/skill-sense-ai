import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ProgressBar from "../components/ProgressBar.jsx";
import ResultCard from "../components/ResultCard.jsx";

export default function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result;

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 mb-4">No analysis data found.</p>
          <button onClick={() => navigate("/")} className="btn-primary">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const roleLabel = result.target_role
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 px-6 py-4 sticky top-0 bg-slate-950/90 backdrop-blur z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white font-bold text-sm">
              SS
            </div>
            <span className="font-semibold text-slate-100">SkillSense AI</span>
          </div>
          <button
            onClick={() => navigate("/")}
            className="text-sm text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1.5"
          >
            ← New Analysis
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
        {/* Page title */}
        <div className="mb-8">
          <p className="text-slate-500 text-sm mb-1">Analysis Results</p>
          <h2 className="text-2xl font-bold text-slate-100">
            {roleLabel}
            <span className="ml-3 text-sm font-normal text-slate-500 capitalize">
              · {result.experience_level} level
            </span>
          </h2>
          {result.resume_skills_extracted && (
            <p className="text-xs text-brand-400 mt-1">
              ✓ {result.resume_skills_extracted.length} skills extracted from resume
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: score + stats */}
          <div className="lg:col-span-1 space-y-4">
            <ProgressBar score={result.score} readiness={result.readiness} />

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="card text-center">
                <p className="text-2xl font-bold text-slate-100">{result.current_skills?.length}</p>
                <p className="text-xs text-slate-500 mt-1">Skills You Have</p>
              </div>
              <div className="card text-center">
                <p className="text-2xl font-bold text-red-400">{result.missing_skills?.length}</p>
                <p className="text-xs text-slate-500 mt-1">Skills Missing</p>
              </div>
              <div className="card text-center">
                <p className="text-2xl font-bold text-slate-100">{result.roadmap?.length}</p>
                <p className="text-xs text-slate-500 mt-1">Week Roadmap</p>
              </div>
              <div className="card text-center">
                <p className="text-2xl font-bold text-slate-100">{result.projects?.length}</p>
                <p className="text-xs text-slate-500 mt-1">Projects</p>
              </div>
            </div>

            {/* Required skills reference */}
            <div className="card">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">Required for Role</p>
              <div className="flex flex-wrap gap-1.5">
                {result.required_skills?.map((skill) => {
                  const has = result.current_skills?.includes(skill.toLowerCase());
                  return (
                    <span
                      key={skill}
                      className={`tag text-xs border ${
                        has
                          ? "bg-emerald-900/30 text-emerald-400 border-emerald-700/50"
                          : "bg-slate-800 text-slate-500 border-slate-700"
                      }`}
                    >
                      {has ? "✓ " : ""}{skill}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right column: detailed results */}
          <div className="lg:col-span-2">
            <ResultCard data={result} />
          </div>
        </div>
      </main>
    </div>
  );
}
