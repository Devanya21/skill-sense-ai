import axios from "axios";

const OLLAMA_URL = "http://localhost:11434/api/generate";
const OLLAMA_MODEL = "llama3";
const LLM_TIMEOUT_MS = 120_000;
const MAX_RETRIES = 2;

// ─── LLM CALL ────────────────────────────────────────────────────────────────

/**
 * Send a prompt to the local Ollama LLM and return the raw response text.
 * Retries up to MAX_RETRIES times on network/timeout errors.
 * @param {string} prompt
 * @param {number} attempt
 * @returns {Promise<string>}
 */
async function callLocalLLM(prompt, attempt = 1) {
  try {
    const response = await axios.post(
      OLLAMA_URL,
      { model: OLLAMA_MODEL, prompt, stream: false },
      { headers: { "Content-Type": "application/json" }, timeout: LLM_TIMEOUT_MS }
    );

    const text = response.data?.response;
    if (!text || !text.trim()) throw new Error("Empty response from Ollama");
    return text.trim();
  } catch (err) {
    if (attempt < MAX_RETRIES) {
      console.warn(`[Agent] LLM call failed (attempt ${attempt}), retrying… ${err.message}`);
      return callLocalLLM(prompt, attempt + 1);
    }
    throw err;
  }
}

// ─── JSON EXTRACTION ─────────────────────────────────────────────────────────

/**
 * Multi-strategy JSON extractor. Tries in order:
 *  1. Direct parse after stripping markdown fences
 *  2. Extract first {...} block from the text
 *  3. Extract first [...] block from the text
 *  4. Return fallback
 *
 * @param {string} raw   - raw LLM output
 * @param {*} fallback   - value returned when all strategies fail
 * @returns {*}
 */
function extractJSON(raw, fallback) {
  if (!raw || typeof raw !== "string") return fallback;

  // Strategy 1 — strip markdown fences and try direct parse
  const stripped = raw
    .replace(/^```(?:json)?[\r\n]*/im, "")
    .replace(/[\r\n]*```\s*$/m, "")
    .trim();

  const direct = tryParse(stripped);
  if (direct !== null) return direct;

  // Strategy 2 — find the outermost {...} block
  const objMatch = extractBalanced(raw, "{", "}");
  if (objMatch) {
    const parsed = tryParse(objMatch);
    if (parsed !== null) return parsed;
  }

  // Strategy 3 — find the outermost [...] block
  const arrMatch = extractBalanced(raw, "[", "]");
  if (arrMatch) {
    const parsed = tryParse(arrMatch);
    if (parsed !== null) return parsed;
  }

  console.warn("[Agent] All JSON extraction strategies failed.\nRaw output:\n", raw.slice(0, 500));
  return fallback;
}

/**
 * Attempt JSON.parse, return null on failure (never throws).
 * @param {string} str
 * @returns {*|null}
 */
function tryParse(str) {
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
}

/**
 * Extract the first balanced block delimited by `open`/`close` chars.
 * Handles nested structures correctly.
 * @param {string} text
 * @param {string} open  - e.g. "{"
 * @param {string} close - e.g. "}"
 * @returns {string|null}
 */
function extractBalanced(text, open, close) {
  const start = text.indexOf(open);
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escape = false;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];

    if (escape) { escape = false; continue; }
    if (ch === "\\" && inString) { escape = true; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (inString) continue;

    if (ch === open)  depth++;
    if (ch === close) depth--;

    if (depth === 0) return text.slice(start, i + 1);
  }

  return null; // unbalanced
}

// ─── SCHEMA VALIDATORS ───────────────────────────────────────────────────────

/**
 * Validate and sanitize a roadmap item.
 * Ensures all required fields exist with correct types.
 */
function sanitizeRoadmapItem(item, index) {
  return {
    week:      typeof item?.week === "number" ? item.week : index + 1,
    topic:     typeof item?.topic === "string" ? item.topic : `Week ${index + 1}`,
    resources: Array.isArray(item?.resources)
      ? item.resources.filter((r) => typeof r === "string")
      : [],
    milestone: typeof item?.milestone === "string" ? item.milestone : ""
  };
}

/**
 * Validate and sanitize a project item.
 */
function sanitizeProject(item) {
  const validDifficulties = ["Beginner", "Intermediate", "Advanced"];
  return {
    title:          typeof item?.title === "string" ? item.title : "Untitled Project",
    description:    typeof item?.description === "string" ? item.description : "",
    skills_covered: Array.isArray(item?.skills_covered)
      ? item.skills_covered.filter((s) => typeof s === "string")
      : [],
    difficulty: validDifficulties.includes(item?.difficulty)
      ? item.difficulty
      : "Intermediate"
  };
}

// ─── PUBLIC AGENT FUNCTIONS ──────────────────────────────────────────────────

/**
 * Extract technical skills from raw resume text using the local LLM.
 * @param {string} resumeText
 * @returns {Promise<string[]>}
 */
export async function extractSkillsFromResume(resumeText) {
  if (!resumeText?.trim()) return [];

  const prompt = `You are a resume parser. Extract ONLY technical skills from the resume text below.

STRICT OUTPUT RULES:
- Output ONLY a valid JSON array of strings. Nothing else.
- No explanation, no markdown, no code fences, no extra text.
- Include only technical skills: languages, frameworks, libraries, tools, databases, platforms, cloud services.
- Exclude soft skills, education, job titles, and company names.

Resume:
${resumeText.slice(0, 3000)}

Output (JSON array only):`;

  try {
    const raw = await callLocalLLM(prompt);
    const parsed = extractJSON(raw, null);

    if (Array.isArray(parsed)) {
      return parsed.filter((s) => typeof s === "string" && s.trim().length > 0);
    }

    // LLM may have returned { skills: [...] } — handle that gracefully
    if (Array.isArray(parsed?.skills)) {
      return parsed.skills.filter((s) => typeof s === "string");
    }

    console.warn("[Agent] extractSkillsFromResume: unexpected shape:", typeof parsed);
    return [];
  } catch (err) {
    console.error("[Agent] extractSkillsFromResume failed:", err.message);
    return [];
  }
}

/**
 * Generate a plain-text explanation of the skill gap using the local LLM.
 * @param {string[]} userSkills
 * @param {string[]} missingSkills
 * @param {string} role
 * @returns {Promise<string>}
 */
export async function explainSkillGaps(userSkills, missingSkills, role) {
  const fallback = missingSkills.length > 0
    ? `You are targeting the ${role} role. You have ${userSkills.length} relevant skills but are missing ${missingSkills.length} key skills. Prioritize: ${missingSkills.slice(0, 3).join(", ")}.`
    : `You have all the required skills for the ${role} role. You are job-ready.`;

  if (missingSkills.length === 0) return fallback;

  const prompt = `You are a senior career coach and technical mentor.

Analyze the skill gap for a candidate targeting the "${role}" role.
Current skills: ${userSkills.join(", ") || "none"}
Missing skills: ${missingSkills.join(", ")}

Write a 2-3 sentence explanation covering:
- What the gap means for this role
- Which missing skills are most critical and why

STRICT OUTPUT RULES:
- Output ONLY a valid JSON object. Nothing else.
- No markdown, no code fences, no extra text outside the JSON.
- Use exactly this structure:

{"explanation":"your explanation here"}`;

  try {
    const raw = await callLocalLLM(prompt);
    const parsed = extractJSON(raw, null);

    if (typeof parsed?.explanation === "string" && parsed.explanation.trim()) {
      return parsed.explanation.trim();
    }

    // Sometimes the LLM returns the explanation as a top-level string key with a different name
    const firstStringValue = parsed && typeof parsed === "object"
      ? Object.values(parsed).find((v) => typeof v === "string" && v.length > 20)
      : null;

    if (firstStringValue) return firstStringValue;

    console.warn("[Agent] explainSkillGaps: no usable explanation in:", parsed);
    return fallback;
  } catch (err) {
    console.error("[Agent] explainSkillGaps failed:", err.message);
    return fallback;
  }
}

/**
 * Generate a structured learning roadmap and project suggestions.
 * @param {string[]} userSkills
 * @param {string[]} missingSkills
 * @param {string} role
 * @param {"junior"|"mid"|"senior"} level
 * @returns {Promise<{ roadmap: object[], projects: object[] }>}
 */
export async function generateRoadmap(userSkills, missingSkills, role, level) {
  if (missingSkills.length === 0) {
    return {
      roadmap: [{
        week: 1,
        topic: "Advanced specialization",
        resources: ["Advanced documentation", "Open source contributions"],
        milestone: "Deepen expertise in your strongest areas"
      }],
      projects: [{
        title: `Senior ${role} Portfolio Project`,
        description: "Build a complex, production-grade project showcasing all your skills.",
        skills_covered: userSkills.slice(0, 4),
        difficulty: "Advanced"
      }]
    };
  }

  const weekCount = level === "senior" ? 12 : level === "mid" ? 8 : 6;

  const prompt = `You are a senior software engineer and learning path designer.

Create a ${weekCount}-week learning roadmap for a ${level}-level developer targeting the "${role}" role.
Current skills: ${userSkills.join(", ") || "none"}
Skills to learn: ${missingSkills.join(", ")}

STRICT OUTPUT RULES:
- Output ONLY a valid JSON object. Nothing else.
- No markdown, no code fences, no extra text outside the JSON.
- roadmap must be an array of ${weekCount} objects.
- projects must be an array of exactly 3 objects.
- Use exactly this structure:

{
  "roadmap":[{"week":1,"topic":"","resources":[""],"milestone":""}],
  "projects":[{"title":"","description":"","skills_covered":[""],"difficulty":"Beginner"}]
}`;

  try {
    const raw = await callLocalLLM(prompt);
    const parsed = extractJSON(raw, null);

    const roadmap = Array.isArray(parsed?.roadmap)
      ? parsed.roadmap.map(sanitizeRoadmapItem).filter((r) => r.topic)
      : [];

    const projects = Array.isArray(parsed?.projects)
      ? parsed.projects.map(sanitizeProject).filter((p) => p.title !== "Untitled Project" || p.description)
      : [];

    if (roadmap.length === 0 && projects.length === 0) {
      console.warn("[Agent] generateRoadmap: empty after sanitization, using fallback");
      return buildFallbackRoadmap(missingSkills, role);
    }

    // Partial results are fine — fill missing side with fallback
    const fallback = buildFallbackRoadmap(missingSkills, role);
    return {
      roadmap:  roadmap.length  > 0 ? roadmap  : fallback.roadmap,
      projects: projects.length > 0 ? projects : fallback.projects
    };
  } catch (err) {
    console.error("[Agent] generateRoadmap failed:", err.message);
    return buildFallbackRoadmap(missingSkills, role);
  }
}

// ─── DETERMINISTIC FALLBACK ───────────────────────────────────────────────────

/**
 * Pure deterministic fallback — no LLM required.
 * Used when the LLM is unavailable or returns unparseable output.
 * @param {string[]} missingSkills
 * @param {string} role
 * @returns {{ roadmap: object[], projects: object[] }}
 */
function buildFallbackRoadmap(missingSkills, role) {
  const roadmap = missingSkills.slice(0, 6).map((skill, i) => ({
    week:      i + 1,
    topic:     `Learn ${skill}`,
    resources: [
      `Official ${skill} documentation`,
      `${skill} crash course on YouTube`,
      `Build a small project using ${skill}`
    ],
    milestone: `Complete a working demo using ${skill}`
  }));

  const projects = [
    {
      title:          `${role} Portfolio Project`,
      description:    `Build a full project demonstrating your ${role} skills using the technologies you have learned.`,
      skills_covered: missingSkills.slice(0, 3),
      difficulty:     "Intermediate"
    },
    {
      title:          "End-to-End CRUD Application",
      description:    "Build a complete CRUD application integrating your newly acquired skills end-to-end.",
      skills_covered: missingSkills.slice(0, 2),
      difficulty:     "Beginner"
    },
    {
      title:          "Open Source Contribution",
      description:    "Find a relevant open source project and contribute a feature or bug fix using your new skills.",
      skills_covered: missingSkills,
      difficulty:     "Advanced"
    }
  ];

  return { roadmap, projects };
}
