import mongoose from "mongoose";
import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __dropstreetMongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = globalThis.__dropstreetMongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis.__dropstreetMongooseCache = cache;

mongoose.set("bufferCommands", false);

export async function connectDB(): Promise<typeof mongoose> {
  if (!env.mongoUri) {
    throw new HttpError(
      503,
      "DATABASE_NOT_CONFIGURED",
      "MONGODB_URI is not configured on the server. Configure MongoDB Atlas or local MongoDB to serve live data."
    );
  }

  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(env.mongoUri, {
        maxPoolSize: 5,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        bufferCommands: false,
      })
      .then((instance) => {
        cache.conn = instance;
        return instance;
      })
      .catch((error) => {
        cache.promise = null;
        cache.conn = null;
        throw new HttpError(
          503,
          "DATABASE_UNAVAILABLE",
          "Unable to connect to MongoDB. Please verify MONGODB_URI and database availability.",
          error instanceof Error ? error.message : String(error)
        );
      });
  }

  return cache.promise;
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
