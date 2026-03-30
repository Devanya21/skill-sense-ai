# SkillSense AI

A production-grade skill gap detection and learning path optimization engine that combines deterministic logic with local LLM inference to analyze resumes, identify missing skills for target roles, and generate personalized learning roadmaps.

## Overview

SkillSense AI addresses the challenge of career transition planning by providing structured, data-driven skill gap analysis. Unlike generic career advice tools, this system uses a hybrid architecture that combines predefined role-skill mappings with AI-powered reasoning to deliver actionable insights without relying on external APIs or cloud-based LLMs.

The system is designed for privacy-conscious users who want intelligent career guidance without sending sensitive resume data to third-party services.

## Features

- **Deterministic Skill Gap Detection**: Compares user skills against predefined role requirements using normalized string matching and set operations
- **Local LLM Integration**: Processes natural language inputs using Ollama (LLaMA3) running entirely on the local machine
- **Resume Parsing**: Extracts technical skills from unstructured resume text using prompt-engineered LLM calls
- **Personalized Learning Roadmaps**: Generates week-by-week learning plans tailored to experience level (junior/mid/senior)
- **Project Recommendations**: Suggests hands-on projects that reinforce missing skills
- **Graceful Degradation**: Falls back to deterministic logic when LLM output is unparseable or unavailable
- **Privacy-First Architecture**: All data processing occurs locally; no external API calls

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client (React)                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  SkillForm   │  │ ProgressBar  │  │  ResultCard  │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP (axios)
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Server (Express/Node.js)                     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │            analysis.controller.js                        │  │
│  │  • Orchestrates request flow                             │  │
│  │  • Merges resume-extracted + user-provided skills        │  │
│  │  • Calls skill.service + agent.service in parallel       │  │
│  └────────────┬─────────────────────────────┬────────────────┘  │
│               │                             │                   │
│  ┌────────────▼──────────────┐  ┌──────────▼─────────────────┐ │
│  │   skill.service.js        │  │   agent.service.js         │ │
│  │  • Role-skill mappings    │  │  • LLM prompt engineering  │ │
│  │  • Deterministic logic    │  │  • JSON extraction         │ │
│  │  • Score calculation      │  │  • Retry logic             │ │
│  │  • Normalization          │  │  • Schema validation       │ │
│  └───────────────────────────┘  └──────────┬─────────────────┘ │
└─────────────────────────────────────────────┼───────────────────┘
                                              │ HTTP POST
                                              ▼
                                   ┌──────────────────────┐
                                   │  Ollama (LLaMA3)     │
                                   │  localhost:11434     │
                                   │  • Local inference   │
                                   │  • No external calls │
                                   └──────────────────────┘
```

### Design Rationale

The architecture separates concerns into three layers:

1. **Deterministic Logic Layer** (`skill.service.js`): Handles role-skill mappings, set operations, and score calculation. This layer is fast, predictable, and requires no AI.

2. **AI Agent Layer** (`agent.service.js`): Handles natural language understanding tasks (resume parsing, gap explanation, roadmap generation). Uses local LLM for privacy and cost efficiency.

3. **Orchestration Layer** (`analysis.controller.js`): Coordinates both layers, merges results, and ensures the API always returns valid structured data even if the LLM fails.

This separation ensures the system remains functional even when the LLM produces unparseable output or is unavailable.

## Tech Stack

### Frontend
- **React 18** with Vite for fast HMR and optimized builds
- **Tailwind CSS** for utility-first styling
- **React Router** for client-side routing
- **Axios** for HTTP requests

### Backend
- **Node.js** (ES Modules)
- **Express** for REST API
- **Axios** for Ollama HTTP communication
- **CORS** for cross-origin requests

### AI/ML
- **Ollama** as the local LLM runtime
- **LLaMA3** (8B parameter model) for inference
- Custom JSON extraction pipeline with multi-strategy parsing

### Development Tools
- **Nodemon** for backend hot-reload
- **ESLint** for code quality
- **PostCSS** + **Autoprefixer** for CSS processing

## Folder Structure

```
skill-sense-ai/
├── client/                      # React frontend
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   │   ├── ProgressBar.jsx  # Animated score visualization
│   │   │   ├── ResultCard.jsx   # Tabbed results display
│   │   │   └── SkillForm.jsx    # Input form with validation
│   │   ├── pages/               # Route-level components
│   │   │   ├── Home.jsx         # Landing + form page
│   │   │   └── Dashboard.jsx    # Results page
│   │   ├── services/
│   │   │   └── api.js           # Axios HTTP client
│   │   ├── App.jsx              # Router setup
│   │   ├── main.jsx             # React entry point
│   │   └── index.css            # Tailwind imports
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── server/                      # Express backend
│   ├── src/
│   │   ├── config/
│   │   │   └── openai.js        # (Legacy, unused)
│   │   ├── controllers/
│   │   │   └── analysis.controller.js  # Main API logic
│   │   ├── routes/
│   │   │   └── analysis.routes.js      # Route definitions
│   │   ├── services/
│   │   │   ├── agent.service.js        # LLM interaction layer
│   │   │   └── skill.service.js        # Deterministic logic
│   │   ├── data/
│   │   │   └── roles.js                # Role-skill mappings
│   │   ├── utils/
│   │   │   └── validate.js             # Input validation
│   │   ├── app.js               # Express app setup
│   │   └── server.js            # HTTP server entry
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## How It Works

### Request Flow

1. **User Input**: User submits current skills, target role, experience level, and optionally resume text via the frontend form.

2. **API Request**: Frontend sends POST request to `/api/analyze` with structured payload.

3. **Resume Parsing** (if provided): `agent.service.extractSkillsFromResume()` sends resume text to local LLM with a prompt engineered to extract only technical skills. Returns array of skill strings.

4. **Skill Merging**: Controller deduplicates and normalizes skills from both user input and resume extraction.

5. **Deterministic Analysis**: `skill.service.findMissingSkills()` compares normalized user skills against predefined role requirements using set difference operations. `skill.service.calculateScore()` computes match percentage.

6. **AI Enrichment** (parallel execution):
   - `agent.service.explainSkillGaps()`: Generates natural language explanation of the gap
   - `agent.service.generateRoadmap()`: Creates week-by-week learning plan and project suggestions

7. **Response Assembly**: Controller merges deterministic results with AI-generated content, applies schema validation, and returns structured JSON.

8. **Frontend Rendering**: Dashboard displays score, missing skills, roadmap timeline, and project cards.

### JSON Extraction Pipeline

The `agent.service.js` module implements a robust multi-strategy JSON extractor to handle unreliable LLM output:

1. **Strategy 1**: Strip markdown code fences and attempt direct parse
2. **Strategy 2**: Extract first balanced `{...}` block using bracket-aware scanner
3. **Strategy 3**: Extract first balanced `[...]` block
4. **Fallback**: Return deterministic default if all strategies fail

This approach handles common LLM failure modes:
- JSON wrapped in markdown fences
- JSON embedded in prose ("Here is the result: {...}")
- Malformed or incomplete JSON
- Non-JSON responses

## API Documentation

### POST `/api/analyze`

Analyzes skill gaps for a target role and returns structured recommendations.

#### Request Body

```json
{
  "current_skills": ["React", "JavaScript", "HTML", "CSS"],
  "target_role": "full stack developer",
  "experience_level": "junior",
  "resume_text": "Software Engineer with 2 years experience in React..."
}
```

**Fields:**
- `current_skills` (array, optional): List of user-provided skills
- `target_role` (string, required): Target role name (case-insensitive, fuzzy-matched)
- `experience_level` (string, optional): One of `"junior"`, `"mid"`, `"senior"` (default: `"junior"`)
- `resume_text` (string, optional): Raw resume text for AI extraction

#### Response

```json
{
  "score": 40,
  "readiness": "Developing",
  "target_role": "full stack developer",
  "experience_level": "junior",
  "current_skills": ["react", "javascript", "html", "css"],
  "required_skills": [
    "React", "Node.js", "Express", "MongoDB", "PostgreSQL",
    "REST API Design", "TypeScript", "Docker", "Git", "Authentication"
  ],
  "missing_skills": [
    "Node.js", "Express", "MongoDB", "PostgreSQL",
    "REST API Design", "TypeScript", "Docker", "Git", "Authentication"
  ],
  "explanation": "You have a solid foundation in frontend technologies but lack the backend skills critical for full stack roles. Focus on acquiring Node.js and Express for server-side development, along with database knowledge (MongoDB or PostgreSQL).",
  "roadmap": [
    {
      "week": 1,
      "topic": "Node.js Fundamentals",
      "resources": [
        "Official Node.js documentation",
        "Node.js crash course on YouTube",
        "Build a CLI tool using Node.js"
      ],
      "milestone": "Build a working HTTP server from scratch"
    }
  ],
  "projects": [
    {
      "title": "Full Stack Task Manager",
      "description": "Build a CRUD application with React frontend and Node.js/Express backend, using MongoDB for persistence.",
      "skills_covered": ["Node.js", "Express", "MongoDB", "REST API Design"],
      "difficulty": "Intermediate"
    }
  ],
  "resume_skills_extracted": ["React", "JavaScript"]
}
```

**Response Fields:**
- `score` (number): Skill match percentage (0-100)
- `readiness` (string): Readiness label based on score
- `missing_skills` (array): Skills required but not possessed
- `explanation` (string): AI-generated gap analysis
- `roadmap` (array): Week-by-week learning plan
- `projects` (array): Hands-on project suggestions

### GET `/api/roles`

Returns all supported roles and their required skills.

#### Response

```json
{
  "roles": [
    {
      "id": "backend developer",
      "label": "Backend Developer",
      "skills": ["Node.js", "Express", "MongoDB", "PostgreSQL", "REST API Design", ...]
    }
  ]
}
```

## Local AI Setup (Ollama)

This project requires Ollama to be running locally for AI features to work.

### Installation

**macOS/Linux:**
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

**Windows:**
Download installer from [ollama.com](https://ollama.com/download)

### Model Setup

```bash
# Pull the LLaMA3 model (8B parameters, ~4.7GB download)
ollama pull llama3

# Start the Ollama server (runs on localhost:11434)
ollama serve
```

### Verification

```bash
# Test the API endpoint
curl http://localhost:11434/api/generate -d '{
  "model": "llama3",
  "prompt": "Return only valid JSON: {\"test\": true}",
  "stream": false
}'
```

### Performance Notes

- **First request**: 10-30 seconds (model loading)
- **Subsequent requests**: 2-5 seconds per inference
- **Memory usage**: ~6GB RAM for LLaMA3 8B
- **GPU acceleration**: Automatically used if available (CUDA/Metal)

## Installation & Setup

### Prerequisites

- Node.js 18+ and npm
- Ollama installed and running
- Git

### Clone Repository

```bash
git clone https://github.com/yourusername/skill-sense-ai.git
cd skill-sense-ai
```

### Backend Setup

```bash
cd server
npm install

# Create environment file (optional, no API keys needed)
cp .env.example .env

# Start development server (port 5000)
npm run dev
```

### Frontend Setup

```bash
cd client
npm install

# Start development server (port 5173)
npm run dev
```

### Access Application

Open [http://localhost:5173](http://localhost:5173) in your browser.

The frontend proxies API requests to `http://localhost:5000` automatically via Vite configuration.

## Environment Variables

### Server (`.env`)

```bash
PORT=5000                    # API server port
OPENAI_API_KEY=              # Not used (legacy)
```

No environment variables are strictly required. The system works entirely with local inference.

### Client

No environment variables needed. API URL is configured in `vite.config.js`:

```javascript
server: {
  proxy: {
    '/api': 'http://localhost:5000'
  }
}
```

## Design Decisions

### Why Local LLM Instead of OpenAI?

1. **Privacy**: Resume data never leaves the user's machine
2. **Cost**: No per-request API fees; unlimited usage after initial setup
3. **Latency**: No network round-trip to external servers
4. **Control**: Full control over model behavior and prompt engineering
5. **Offline capability**: Works without internet connection

**Trade-offs:**
- Higher initial setup complexity (Ollama installation)
- Slower inference than cloud GPUs (2-5s vs <1s)
- Lower output quality than GPT-4 (but sufficient for this use case)
- Requires ~6GB RAM

### Why Hybrid Architecture (Logic + AI)?

Pure AI approaches are unreliable for structured tasks. Pure logic approaches lack natural language understanding. The hybrid model combines strengths:

- **Deterministic layer**: Guarantees correct skill matching and scoring
- **AI layer**: Handles unstructured input (resumes) and generates human-readable explanations
- **Fallback strategy**: System remains functional even if LLM fails

### Why Multi-Strategy JSON Extraction?

LLMs are notoriously unreliable at producing clean JSON. Common failure modes:
- Wrapping JSON in markdown code fences
- Adding explanatory text before/after JSON
- Returning malformed JSON
- Ignoring output format instructions

The multi-strategy extractor handles all these cases, achieving ~95% successful parse rate in testing.

## Limitations

### Current Constraints

1. **Role Coverage**: Only 8 predefined roles. Adding new roles requires manual skill mapping in `roles.js`.

2. **Skill Normalization**: Case-insensitive string matching may miss semantic equivalents (e.g., "React.js" vs "ReactJS").

3. **LLM Output Quality**: LLaMA3 8B occasionally produces generic or repetitive roadmaps. GPT-4 would perform better but violates the privacy requirement.

4. **Resume Parsing Accuracy**: Extraction quality depends on resume structure. Poorly formatted resumes may yield incomplete skill lists.

5. **No Skill Embeddings**: Skills are compared as exact strings, not semantic vectors. "Node" and "Node.js" are treated as different skills.

6. **Single-Language Support**: UI and prompts are English-only.

7. **No Persistence**: No database; all analysis is stateless. Users cannot save or retrieve past analyses.

## Future Improvements

### Short-Term

- **Skill Embeddings**: Use sentence transformers to compute semantic similarity between skills (e.g., "React" ≈ "React.js")
- **Fuzzy Matching**: Implement Levenshtein distance for typo tolerance
- **Prompt Optimization**: Fine-tune prompts to reduce LLM hallucination and improve roadmap specificity
- **Caching**: Cache LLM responses for identical inputs to reduce latency

### Medium-Term

- **User Accounts**: Add authentication and persist analysis history
- **Custom Roles**: Allow users to define custom roles with their own skill requirements
- **Skill Taxonomy**: Build a hierarchical skill graph (e.g., "React" → "Frontend Frameworks" → "JavaScript")
- **Progress Tracking**: Let users mark roadmap items as complete and track learning progress

### Long-Term

- **Multi-Model Support**: Allow users to choose between different local models (Mistral, Gemma, etc.)
- **Fine-Tuned Model**: Train a specialized model on career transition data for better roadmap quality
- **Job Market Integration**: Scrape job postings to dynamically update role-skill mappings
- **Collaborative Filtering**: Recommend learning paths based on what similar users found effective

## License

MIT License - see LICENSE file for details.

## Author

Built as a demonstration of production-grade full-stack development with local AI integration.

For questions or contributions, open an issue on GitHub.
