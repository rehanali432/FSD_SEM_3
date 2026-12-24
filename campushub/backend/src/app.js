import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";
import env from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import submissionRoutes from "./routes/submissionRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import resourceRoutes from "./routes/resourceRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { AppError, errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser clients (Postman, curl, health checks) and allowlisted origins
      if (!origin || env.clientOrigins.includes(origin) || env.clientOrigins.includes("*")) {
        return callback(null, true);
      }
      return callback(new AppError("CORS origin not allowed", 403));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

if (env.nodeEnv === "development") {
  app.use(morgan("dev"));
}

// Ensure MongoDB is connected in serverless runtimes before API routes execute
app.use("/api", async (req, _res, next) => {
  if (mongoose.connection.readyState !== 1 && env.mongoUri) {
    if (req.path === "/health") {
      try {
        await connectDatabase();
      } catch {
        // Let /api/health report 503 degraded state cleanly instead of 500
      }
      return next();
    }
    await connectDatabase();
  }
  return next();
});

app.get("/", (_req, res) => {
  res.json({
    name: "CampusHub API",
    version: "1.0.0",
    health: "/api/health",
  });
});

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
