import { ROLE_SKILL_MAP, ROLE_ALIASES } from "../data/roles.js";

/**
 * Normalize a skill string: trim, lowercase for comparison.
 */
export function normalizeSkill(skill) {
  return skill.trim().toLowerCase();
}

/**
 * Normalize an array of skills.
 */
export function normalizeSkills(skills) {
  return skills
    .filter((s) => typeof s === "string" && s.trim().length > 0)
    .map(normalizeSkill);
}

/**
 * Resolve a role string to a canonical key in ROLE_SKILL_MAP.
 */
export function resolveRole(targetRole) {
  const normalized = normalizeSkill(targetRole);
  if (ROLE_SKILL_MAP[normalized]) return normalized;
  if (ROLE_ALIASES[normalized]) return ROLE_ALIASES[normalized];
  // Fuzzy: find first key that includes the input
  const fuzzy = Object.keys(ROLE_SKILL_MAP).find((key) => key.includes(normalized));
  return fuzzy || null;
}

/**
 * Get required skills for a role.
 */
export function getRequiredSkills(targetRole) {
  const role = resolveRole(targetRole);
  if (!role) return null;
  return ROLE_SKILL_MAP[role];
}

/**
 * Find missing skills by comparing user skills against role requirements.
 * Returns original-cased required skills that are missing.
 */
export function findMissingSkills(userSkills, targetRole) {
  const required = getRequiredSkills(targetRole);
  if (!required) return { missing: [], required: [], resolvedRole: null };

  const normalizedUser = normalizeSkills(userSkills);
  const missing = required.filter(
    (req) => !normalizedUser.includes(normalizeSkill(req))
  );

  return {
    missing,
    required,
    resolvedRole: resolveRole(targetRole)
  };
}

/**
 * Calculate a skill match score (0–100).
 */
export function calculateScore(userSkills, targetRole) {
  const required = getRequiredSkills(targetRole);
  if (!required || required.length === 0) return 0;

  const normalizedUser = normalizeSkills(userSkills);
  const matched = required.filter((req) =>
    normalizedUser.includes(normalizeSkill(req))
  );

  return Math.round((matched.length / required.length) * 100);
}

/**
 * Determine experience label from score.
 */
export function getReadinessLabel(score) {
  if (score >= 80) return "Job Ready";
  if (score >= 60) return "Almost There";
  if (score >= 40) return "Developing";
  return "Beginner";
}
