/**
 * Validate the /api/analyze request body.
 * Returns an array of error messages (empty if valid).
 */
export function validateAnalyzeBody(body) {
  const errors = [];

  if (!body || typeof body !== "object") {
    errors.push("Request body must be a JSON object.");
    return errors;
  }

  const { current_skills, target_role, experience_level } = body;

  if (!target_role || typeof target_role !== "string" || !target_role.trim()) {
    errors.push("target_role is required and must be a non-empty string.");
  }

  if (current_skills !== undefined && !Array.isArray(current_skills)) {
    errors.push("current_skills must be an array of strings.");
  }

  const validLevels = ["junior", "mid", "senior"];
  if (experience_level && !validLevels.includes(experience_level.toLowerCase())) {
    errors.push(`experience_level must be one of: ${validLevels.join(", ")}.`);
  }

  return errors;
}
