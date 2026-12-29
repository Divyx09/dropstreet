import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./db/connect.js";

async function start() {
  try {
    await connectDB();
    console.log("[dropstreet-api] Connected to MongoDB.");
  } catch (error) {
    console.warn(
      "[dropstreet-api] Starting server without active MongoDB connection:",
      error instanceof Error ? error.message : error
    );
  }

  app.listen(env.port, () => {
    console.log(`[dropstreet-api] Listening on http://localhost:${env.port}`);
  });
}

start();
