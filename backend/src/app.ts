import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { connectDB } from "./db/connect.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { attachSession } from "./middleware/session.js";
import adminRoutes from "./routes/admin.js";
import cartRoutes from "./routes/cart.js";
import dropRoutes from "./routes/drops.js";
import healthRoutes from "./routes/health.js";
import orderRoutes from "./routes/orders.js";
import productRoutes from "./routes/products.js";
import waitlistRoutes from "./routes/waitlist.js";

const app = express();

app.set("trust proxy", 1);

const helmetFn =
  typeof helmet === "function"
    ? helmet
    : (helmet as unknown as { default: () => express.RequestHandler }).default;
app.use(helmetFn());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }
      if (
        env.corsOrigins.includes(origin) ||
        env.corsOrigins.includes("*") ||
        origin.endsWith(".vercel.app")
      ) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} is not allowed by CORS policy.`));
    },
    credentials: true,
    exposedHeaders: ["x-session-id"],
  })
);

app.use(express.json({ limit: "1mb" }));

// Root service info
app.get("/", (_req, res) => {
  res.json({
    service: "DropStreet API (EC-01)",
    version: "1.0.0",
    endpoints: [
      "/api/health",
      "/api/drops",
      "/api/drops/active",
      "/api/products",
      "/api/cart",
      "/api/orders",
      "/api/orders/track",
      "/api/waitlist",
      "/api/admin",
    ],
  });
});

// Health route manages its own DB ping status
app.use("/api/health", healthRoutes);

// All live data routes require MongoDB connection
app.use("/api", async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/api/drops", dropRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", attachSession, cartRoutes);
app.use("/api/orders", attachSession, orderRoutes);
app.use("/api/waitlist", waitlistRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
