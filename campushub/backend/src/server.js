import app from "./app.js";
import env, { validateRuntimeEnv } from "./config/env.js";
import { connectDatabase } from "./config/db.js";

async function startServer() {
  validateRuntimeEnv();
  await connectDatabase();

  app.listen(env.port, () => {
    console.log(`CampusHub API listening on http://localhost:${env.port}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start CampusHub server:", error.message);
  process.exit(1);
});
