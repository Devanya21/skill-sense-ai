import React, { useState } from "react";

const difficultyColor = {
  Beginner: "bg-emerald-900 text-emerald-300 border-emerald-700",
  Intermediate: "bg-yellow-900 text-yellow-300 border-yellow-700",
  Advanced: "bg-red-900 text-red-300 border-red-700"
};

function SkillTag({ skill, variant = "missing" }) {
  const styles = {
    missing: "bg-red-900/50 text-red-300 border border-red-700",
    current: "bg-brand-900/50 text-brand-300 border border-brand-700",
    covered: "bg-slate-800 text-slate-400 border border-slate-700"
  };
  return (
    <span className={`tag text-xs ${styles[variant]}`}>{skill}</span>
  );
}

function RoadmapItem({ item, index }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-slate-800 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-4 p-4 text-left hover:bg-slate-800/50 transition-colors"
        aria-expanded={open}
      >
        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-500/20 text-brand-400 text-sm font-bold flex items-center justify-center border border-brand-500/30">
          {item.week}
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-slate-100 truncate">{item.topic}</p>
          <p className="text-xs text-slate-500 mt-0.5 truncate">{item.milestone}</p>
        </div>
        <svg
          className={`w-4 h-4 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="px-4 pb-4 pt-0 border-t border-slate-800">
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-2 mt-3">Resources</p>
          <ul className="space-y-1">
            {item.resources?.map((r, i) => (
              <li key={i} className="text-sm text-slate-400 flex items-start gap-2">
                <span className="text-brand-500 mt-0.5">→</span> {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project }) {
  return (
    <div className="card hover:border-slate-700 transition-colors">
      <div className="flex items-start justify-between gap-3 mb-2">
        <h4 className="font-semibold text-slate-100">{project.title}</h4>
        <span className={`tag text-xs border flex-shrink-0 ${difficultyColor[project.difficulty] || difficultyColor.Intermediate}`}>
          {project.difficulty}
        </span>
      </div>
      <p className="text-sm text-slate-400 mb-3">{project.description}</p>
      <div className="flex flex-wrap gap-1.5">
        {project.skills_covered?.map((s) => (
          <SkillTag key={s} skill={s} variant="covered" />
        ))}
      </div>
    </div>
  );
}

export default function ResultCard({ data }) {
  const [activeTab, setActiveTab] = useState("gaps");

  const tabs = [
    { id: "gaps", label: "Skill Gaps" },
    { id: "roadmap", label: "Roadmap" },
    { id: "projects", label: "Projects" }
  ];

  return (
    <div className="space-y-6">
      {/* Explanation */}
      {data.explanation && (
        <div className="card border-brand-500/30 bg-brand-900/10">
          <p className="text-sm text-slate-300 leading-relaxed">
            <span className="text-brand-400 font-semibold">AI Analysis: </span>
            {data.explanation}
          </p>
        </div>
      )}

      {/* Tabs */}
      <div className="card p-0 overflow-hidden">
        <div className="flex border-b border-slate-800">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "text-brand-400 border-b-2 border-brand-500 bg-brand-500/5"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {tab.label}
              {tab.id === "gaps" && (
                <span className="ml-2 text-xs bg-red-900/50 text-red-400 px-1.5 py-0.5 rounded-full">
                  {data.missing_skills?.length}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Skill Gaps Tab */}
          {activeTab === "gaps" && (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">Missing Skills</p>
                <div className="flex flex-wrap gap-2">
                  {data.missing_skills?.length > 0
                    ? data.missing_skills.map((s) => <SkillTag key={s} skill={s} variant="missing" />)
                    : <p className="text-emerald-400 text-sm">No missing skills — you're ready!</p>
                  }
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">Your Current Skills</p>
                <div className="flex flex-wrap gap-2">
                  {data.current_skills?.map((s) => <SkillTag key={s} skill={s} variant="current" />)}
                </div>
              </div>
            </div>
          )}

          {/* Roadmap Tab */}
          {activeTab === "roadmap" && (
            <div className="space-y-3">
              {data.roadmap?.length > 0
                ? data.roadmap.map((item, i) => <RoadmapItem key={i} item={item} index={i} />)
                : <p className="text-slate-500 text-sm">No roadmap generated.</p>
              }
            </div>
          )}

          {/* Projects Tab */}
          {activeTab === "projects" && (
            <div className="space-y-4">
              {data.projects?.length > 0
                ? data.projects.map((p, i) => <ProjectCard key={i} project={p} />)
                : <p className="text-slate-500 text-sm">No projects generated.</p>
              }
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
