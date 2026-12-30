import mongoose from "mongoose";
import env from "./env.js";

// Cache connection promise across serverless cold/warm invocations so we do
// not open duplicate Mongoose connection pools on every request.
let cachedConnectionPromise = null;

export async function connectDatabase(customUri) {
  const uri = customUri || env.mongoUri;

  if (!uri) {
    throw new Error("Cannot connect to MongoDB: MONGODB_URI is not configured.");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // Share only an active connecting attempt; never reuse a stale promise after disconnect
  if (mongoose.connection.readyState !== 2) {
    cachedConnectionPromise = null;
  }

  if (!cachedConnectionPromise) {
    cachedConnectionPromise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 10000,
      })
      .then((mongooseInstance) => mongooseInstance.connection)
      .finally(() => {
        cachedConnectionPromise = null;
      });
  }

  return cachedConnectionPromise;
}

export function getDatabaseStatus() {
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  return states[mongoose.connection.readyState] || "unknown";
}
