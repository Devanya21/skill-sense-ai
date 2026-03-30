import {
  findMissingSkills,
  calculateScore,
  getReadinessLabel,
  normalizeSkills
} from "../services/skill.service.js";
import {
  extractSkillsFromResume,
  explainSkillGaps,
  generateRoadmap
} from "../services/agent.service.js";

/**
 * POST /api/analyze
 * Main analysis endpoint — deterministic logic + AI enrichment.
 */
export async function analyzeSkills(req, res) {
  try {
    const {
      current_skills = [],
      target_role = "",
      experience_level = "junior",
      resume_text = ""
    } = req.body;

    // Validate required fields
    if (!target_role.trim()) {
      return res.status(400).json({ error: "target_role is required." });
    }

    // Step 1: Extract skills from resume (AI)
    const resumeSkills = await extractSkillsFromResume(resume_text);

    // Step 2: Merge and deduplicate skills
    const allSkillsRaw = [...current_skills, ...resumeSkills];
    const mergedSkills = [...new Set(normalizeSkills(allSkillsRaw))];

    // Step 3: Deterministic skill gap analysis
    const { missing, required, resolvedRole } = findMissingSkills(mergedSkills, target_role);

    if (!resolvedRole) {
      return res.status(404).json({
        error: `Role "${target_role}" not found. Available roles: Backend Developer, Frontend Developer, Full Stack Developer, Data Scientist, Machine Learning Engineer, DevOps Engineer, Mobile Developer, Cloud Architect.`
      });
    }

    // Step 4: Calculate score
    const score = calculateScore(mergedSkills, target_role);
    const readiness = getReadinessLabel(score);

    // Step 5: AI enrichment (explanation + roadmap)
    const [explanation, { roadmap, projects }] = await Promise.all([
      explainSkillGaps(mergedSkills, missing, resolvedRole, experience_level),
      generateRoadmap(mergedSkills, missing, resolvedRole, experience_level)
    ]);

    return res.status(200).json({
      score,
      readiness,
      target_role: resolvedRole,
      experience_level,
      current_skills: mergedSkills,
      required_skills: required,
      missing_skills: missing,
      explanation,
      roadmap,
      projects,
      resume_skills_extracted: resumeSkills.length > 0 ? resumeSkills : undefined
    });
  } catch (err) {
    console.error("[analyzeSkills] Unexpected error:", err);
    return res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

/**
 * GET /api/roles
 * Returns all supported roles.
 */
export async function getRoles(req, res) {
  const { ROLE_SKILL_MAP } = await import("../data/roles.js");
  return res.status(200).json({
    roles: Object.keys(ROLE_SKILL_MAP).map((role) => ({
      id: role,
      label: role
        .split(" ")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
      skills: ROLE_SKILL_MAP[role]
    }))
  });
}
