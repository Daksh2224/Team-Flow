import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import { initDatabase } from "./db/database.js";
import { seedDatabaseIfEmpty } from "./db/seed.js";
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import teamRoutes from "./routes/teamRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";

// Initialize relational SQLite schema and seed initial data if empty
initDatabase();
seedDatabaseIfEmpty();

const app = express();

app.use(
  cors({
    origin: [env.CLIENT_ORIGIN, "http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "teamflow-api" });
});

// Domain API routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/team", teamRoutes);
app.use("/api", notificationRoutes);
app.use("/api/analytics", analyticsRoutes);

// 404 handler for unknown API endpoints
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API endpoint not found." });
});

// Centralized error handler (never leaks raw stack traces to clients)
app.use((err, _req, res, _next) => {
  console.error("[TeamFlow API Error]", err);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(env.PORT, () => {
  console.log(`TeamFlow API listening on http://localhost:${env.PORT}`);
});
