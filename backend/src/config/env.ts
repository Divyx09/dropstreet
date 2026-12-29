import dotenv from "dotenv";

dotenv.config();

const rawOrigins = process.env.CORS_ORIGIN ?? "http://localhost:3000";

export const env = {
  port: Number(process.env.PORT ?? 5000),
  nodeEnv: process.env.NODE_ENV ?? "development",
  mongoUri: process.env.MONGODB_URI ?? "",
  corsOrigins: rawOrigins
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  adminPassword: process.env.ADMIN_PASSWORD ?? "",
  jwtSecret: process.env.JWT_SECRET ?? "",
  freeShippingThresholdInr: 4999,
  standardShippingInr: 249,
  usdExchangeRate: 84,
} as const;
