import dotenv from "dotenv";

dotenv.config();

/**
 * Centralized environment settings with dynamic getters so runtime or test
 * environment overrides (e.g., process.env.JWT_SECRET) take effect cleanly.
 */
const env = {
  get nodeEnv() {
    return process.env.NODE_ENV || "development";
  },
  get port() {
    return Number(process.env.PORT) || 5000;
  },
  get mongoUri() {
    return process.env.MONGODB_URI || "";
  },
  get jwtSecret() {
    return (
      process.env.JWT_SECRET ||
      (this.nodeEnv === "test" ? "campushub-test-secret-key" : "")
    );
  },
  get jwtExpiresIn() {
    return process.env.JWT_EXPIRES_IN || "7d";
  },
  get clientOrigins() {
    return (process.env.CLIENT_ORIGIN || "http://localhost:5173")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);
  },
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
