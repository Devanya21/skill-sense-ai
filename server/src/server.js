import app from "./app.js";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[Server] SkillSense API running on http://localhost:${PORT}`);
  console.log(`[Server] OpenAI AI features: ${process.env.OPENAI_API_KEY ? "ENABLED" : "DISABLED (fallback mode)"}`);
});
