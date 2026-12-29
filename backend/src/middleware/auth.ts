import crypto from "crypto";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

export interface AdminTokenPayload {
  role: "admin";
  iat: number;
  exp: number;
}

export function isAdminAuthConfigured(): boolean {
  return Boolean(env.adminPassword && env.adminPassword.length >= 6 && env.jwtSecret && env.jwtSecret.length >= 16);
}

export function verifyAdminPassword(candidate: string): boolean {
  if (!isAdminAuthConfigured()) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(env.adminPassword);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function signAdminToken(): string {
  if (!env.jwtSecret) {
    throw new HttpError(503, "AUTH_NOT_CONFIGURED", "JWT_SECRET is not configured.");
  }
  return jwt.sign({ role: "admin" }, env.jwtSecret, { expiresIn: "12h" });
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!isAdminAuthConfigured()) {
    return next(
      new HttpError(
        503,
        "ADMIN_AUTH_NOT_CONFIGURED",
        "Set ADMIN_PASSWORD (min 6 chars) and JWT_SECRET (min 16 chars) to enable the Admin Ops console."
      )
    );
  }

  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return next(new HttpError(401, "UNAUTHORIZED", "Missing or invalid authorization token."));
  }

  const token = header.slice("Bearer ".length).trim();
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as AdminTokenPayload;
    if (decoded.role !== "admin") {
      return next(new HttpError(403, "FORBIDDEN", "Insufficient permissions."));
    }
    return next();
  } catch {
    return next(new HttpError(401, "INVALID_TOKEN", "Session expired or invalid token."));
  }
}
