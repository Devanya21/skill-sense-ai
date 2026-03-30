import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
  timeout: 30000
});

/**
 * Analyze skill gaps for a given role.
 * @param {{ current_skills: string[], target_role: string, experience_level: string, resume_text?: string }} payload
 */
export async function analyzeSkills(payload) {
  const { data } = await api.post("/analyze", payload);
  return data;
}

/**
 * Fetch all supported roles.
 */
export async function fetchRoles() {
  const { data } = await api.get("/roles");
  return data.roles;
}
