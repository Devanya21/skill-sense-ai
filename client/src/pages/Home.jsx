import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import SkillForm from "../components/SkillForm.jsx";
import { analyzeSkills } from "../services/api.js";

export default function Home() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (formData) => {
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeSkills(formData);
      navigate("/dashboard", { state: { result } });
    } catch (err) {
      const msg = err.response?.data?.error || "Something went wrong. Is the server running?";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white font-bold text-sm">
            SS
          </div>
          <span className="font-semibold text-slate-100">SkillSense AI</span>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-medium px-3 py-1.5 rounded-full mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
              AI-Powered Skill Analysis
            </div>
            <h1 className="text-4xl font-bold text-slate-100 mb-3 leading-tight">
              Find Your Skill Gaps.<br />
              <span className="text-brand-400">Build Your Path.</span>
            </h1>
            <p className="text-slate-400 text-lg max-w-md mx-auto">
              Enter your skills and target role. Get a personalized gap analysis, score, and learning roadmap in seconds.
            </p>
          </div>

          <div className="card">
            {error && (
              <div className="mb-6 p-4 bg-red-900/30 border border-red-700/50 rounded-xl text-red-300 text-sm">
                {error}
              </div>
            )}
            <SkillForm onSubmit={handleSubmit} loading={loading} />
          </div>

          {/* Feature hints */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            {[
              { icon: "🎯", label: "Skill Gap Detection" },
              { icon: "🗺️", label: "Learning Roadmap" },
              { icon: "💡", label: "Project Suggestions" }
            ].map((f) => (
              <div key={f.label} className="text-center p-3 rounded-xl bg-slate-900/50 border border-slate-800">
                <div className="text-2xl mb-1">{f.icon}</div>
                <p className="text-xs text-slate-500">{f.label}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
