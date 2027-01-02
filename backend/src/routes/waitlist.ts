import { Router, type RequestHandler } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { Drop } from "../models/Drop.js";
import { WaitlistEntry } from "../models/Waitlist.js";
import { HttpError } from "../utils/httpError.js";

const router = Router();

const rateLimitFn = (
  typeof rateLimit === "function"
    ? rateLimit
    : (rateLimit as unknown as { default: (opts?: Record<string, unknown>) => RequestHandler }).default
) as (opts?: Record<string, unknown>) => RequestHandler;

const waitlistLimiter = rateLimitFn({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

const waitlistSchema = z.object({
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(24).optional(),
  dropSlug: z.string().trim().min(1).max(80),
  preferredSize: z.enum(["XS", "S", "M", "L", "XL", "XXL", "OS"]).optional(),
});

router.get("/count", async (req, res, next) => {
  try {
    const dropSlug = typeof req.query.dropSlug === "string" ? req.query.dropSlug.toLowerCase() : "";
    if (!dropSlug) {
      throw new HttpError(400, "MISSING_DROP_SLUG", "Query parameter dropSlug is required.");
    }
    const count = await WaitlistEntry.countDocuments({ dropSlug });
    res.json({ dropSlug, count });
  } catch (error) {
    next(error);
  }
});

router.post("/", waitlistLimiter, async (req, res, next) => {
  try {
    const body = waitlistSchema.parse(req.body);
    const dropSlug = body.dropSlug.toLowerCase();

    const drop = await Drop.findOne({ slug: dropSlug }).lean();
    if (!drop) {
      throw new HttpError(404, "DROP_NOT_FOUND", `Drop "${dropSlug}" was not found.`);
    }

    const existing = await WaitlistEntry.findOne({ email: body.email.toLowerCase(), dropSlug });
    if (existing) {
      const count = await WaitlistEntry.countDocuments({ dropSlug });
      res.status(200).json({
        alreadyRegistered: true,
        message: "You are already locked in for early access to this drop.",
        count,
        entry: existing,
      });
      return;
    }

    const entry = await WaitlistEntry.create({
      email: body.email.toLowerCase(),
      phone: body.phone || undefined,
      dropSlug,
      preferredSize: body.preferredSize,
    });

    const count = await WaitlistEntry.countDocuments({ dropSlug });

    res.status(201).json({
      alreadyRegistered: false,
      message: `Early access confirmed for ${drop.code}. You are #${count} on the list.`,
      count,
      entry,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
