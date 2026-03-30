import React, { useState, useEffect } from "react";
import { fetchRoles } from "../services/api.js";

const EXPERIENCE_LEVELS = [
  { value: "junior", label: "Junior (0–2 years)" },
  { value: "mid", label: "Mid-Level (2–5 years)" },
  { value: "senior", label: "Senior (5+ years)" }
];

export default function SkillForm({ onSubmit, loading }) {
  const [roles, setRoles] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [form, setForm] = useState({
    current_skills: [],
    target_role: "",
    experience_level: "junior",
    resume_text: ""
  });

  useEffect(() => {
    fetchRoles()
      .then(setRoles)
      .catch(() => setRoles([]));
  }, []);

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    const skills = trimmed.split(",").map((s) => s.trim()).filter(Boolean);
    const unique = [...new Set([...form.current_skills, ...skills])];
    setForm((f) => ({ ...f, current_skills: unique }));
    setSkillInput("");
  };

  const removeSkill = (skill) => {
    setForm((f) => ({ ...f, current_skills: f.current_skills.filter((s) => s !== skill) }));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.target_role) return;
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Target Role */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2" htmlFor="target_role">
          Target Role <span className="text-red-400">*</span>
        </label>
        <select
          id="target_role"
          className="input-field"
          value={form.target_role}
          onChange={(e) => setForm((f) => ({ ...f, target_role: e.target.value }))}
          required
        >
          <option value="">Select a role...</option>
          {roles.map((r) => (
            <option key={r.id} value={r.id}>{r.label}</option>
          ))}
        </select>
      </div>

      {/* Experience Level */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">Experience Level</label>
        <div className="grid grid-cols-3 gap-2">
          {EXPERIENCE_LEVELS.map((lvl) => (
            <button
              key={lvl.value}
              type="button"
              onClick={() => setForm((f) => ({ ...f, experience_level: lvl.value }))}
              className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-colors ${
                form.experience_level === lvl.value
                  ? "bg-brand-500/20 border-brand-500 text-brand-300"
                  : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600"
              }`}
            >
              {lvl.label}
            </button>
          ))}
        </div>
      </div>

      {/* Skills Input */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2" htmlFor="skill_input">
          Your Current Skills
        </label>
        <div className="flex gap-2">
          <input
            id="skill_input"
            type="text"
            className="input-field"
            placeholder="e.g. React, Node.js, SQL (comma-separated)"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            type="button"
            onClick={addSkill}
            className="flex-shrink-0 bg-slate-700 hover:bg-slate-600 text-slate-200 px-4 py-3 rounded-xl transition-colors text-sm font-medium"
          >
            Add
          </button>
        </div>
        <p className="text-xs text-slate-600 mt-1.5">Press Enter or comma to add multiple skills</p>

        {form.current_skills.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {form.current_skills.map((skill) => (
              <span
                key={skill}
                className="tag bg-brand-900/40 text-brand-300 border border-brand-700/50 text-xs gap-1.5"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="text-brand-500 hover:text-red-400 transition-colors leading-none"
                  aria-label={`Remove ${skill}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Resume Text */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2" htmlFor="resume_text">
          Resume Text <span className="text-slate-600 font-normal">(optional — AI will extract skills)</span>
        </label>
        <textarea
          id="resume_text"
          className="input-field resize-none"
          rows={5}
          placeholder="Paste your resume text here for AI-powered skill extraction..."
          value={form.resume_text}
          onChange={(e) => setForm((f) => ({ ...f, resume_text: e.target.value }))}
        />
      </div>

      <button
        type="submit"
        className="btn-primary w-full text-base"
        disabled={loading || !form.target_role}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            Analyzing...
          </span>
        ) : (
          "Analyze My Skills →"
        )}
      </button>
    </form>
  );
}
