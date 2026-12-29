import crypto from "crypto";
import type { NextFunction, Request, Response } from "express";

export interface SessionRequest extends Request {
  sessionId?: string;
}

const SESSION_PATTERN = /^[a-zA-Z0-9_-]{8,80}$/;

export function attachSession(req: SessionRequest, res: Response, next: NextFunction): void {
  const headerVal = req.headers["x-session-id"];
  const raw = typeof headerVal === "string" ? headerVal.trim() : "";

  if (raw && SESSION_PATTERN.test(raw)) {
    req.sessionId = raw;
  } else {
    const generated = `ds_${crypto.randomBytes(16).toString("hex")}`;
    req.sessionId = generated;
    res.setHeader("x-session-id", generated);
  }

  next();
}
