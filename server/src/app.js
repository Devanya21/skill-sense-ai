import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import analysisRoutes from "./routes/analysis.routes.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

// Routes
app.use("/api", analysisRoutes);

// Health check
app.get("/health", (req, res) => res.json({ status: "ok", timestamp: new Date().toISOString() }));

// 404 handler
app.use((req, res) => res.status(404).json({ error: "Route not found." }));

// Global error handler
app.use((err, req, res, next) => {
  console.error("[App Error]", err);
  res.status(500).json({ error: "Something went wrong." });
});

export default app;
