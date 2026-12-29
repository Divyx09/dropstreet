import mongoose from "mongoose";
import { Router } from "express";
import { connectDB, isDatabaseConnected } from "../db/connect.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    await connectDB();
    const dbState = isDatabaseConnected() ? "connected" : "disconnected";
    if (mongoose.connection.db) {
      await mongoose.connection.db.admin().ping();
    }
    res.json({
      status: "ok",
      service: "dropstreet-backend",
      database: dbState,
      serverTime: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      status: "degraded",
      service: "dropstreet-backend",
      database: "unavailable",
      message: error instanceof Error ? error.message : "Database unavailable",
      serverTime: new Date().toISOString(),
    });
  }
});

export default router;
