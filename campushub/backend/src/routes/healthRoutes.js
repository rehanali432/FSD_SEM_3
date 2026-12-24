import { Router } from "express";
import { getDatabaseStatus } from "../config/db.js";

const router = Router();

router.get("/", (_req, res) => {
  const dbStatus = getDatabaseStatus();
  const isHealthy = dbStatus === "connected";

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    service: "campushub-backend",
    status: isHealthy ? "ok" : "degraded",
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
});

export default router;
