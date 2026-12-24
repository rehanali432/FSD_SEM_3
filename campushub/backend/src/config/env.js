import dotenv from "dotenv";

dotenv.config();

/**
 * Centralized environment settings with safe development defaults.
 * Production deployments must set MONGODB_URI and JWT_SECRET explicitly.
 */
const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || "",
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === "test" ? "campushub-test-secret-key" : ""),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientOrigins: (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};

export function validateRuntimeEnv() {
  if (!env.mongoUri) {
    throw new Error("MONGODB_URI environment variable is required.");
  }
  if (!env.jwtSecret) {
    throw new Error("JWT_SECRET environment variable is required.");
  }
}

export default env;
