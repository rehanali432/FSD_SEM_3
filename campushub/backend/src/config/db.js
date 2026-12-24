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

  if (!cachedConnectionPromise) {
    cachedConnectionPromise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 8000,
      })
      .then((mongooseInstance) => mongooseInstance.connection)
      .catch((error) => {
        cachedConnectionPromise = null;
        throw error;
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
