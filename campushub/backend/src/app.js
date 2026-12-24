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
app.use("/api", async (_req, _res, next) => {
  if (mongoose.connection.readyState !== 1 && env.mongoUri) {
    await connectDatabase();
  }
  next();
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

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
