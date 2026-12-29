import { Router } from "express";
import { Drop } from "../models/Drop.js";
import { Product } from "../models/Product.js";
import { WaitlistEntry } from "../models/Waitlist.js";
import { HttpError } from "../utils/httpError.js";

const router = Router();

function computeDropPhase(drop: { startsAt: Date; endsAt: Date; isArchive: boolean }, nowMs: number) {
  if (drop.isArchive) return "archive" as const;
  if (nowMs < drop.startsAt.getTime()) return "upcoming" as const;
  if (nowMs <= drop.endsAt.getTime()) return "live" as const;
  return "ended" as const;
}

async function enrichDrop(
  drop: Record<string, unknown> & {
    slug: string;
    startsAt: Date;
    endsAt: Date;
    isArchive: boolean;
    isFeatured: boolean;
    totalAllocation: number;
  }
) {
  const nowMs = Date.now();
  const phase = computeDropPhase(drop, nowMs);
  const products = await Product.find({ dropSlug: drop.slug }).lean();

  let remainingStock = 0;
  let initialStock = 0;
  for (const product of products) {
    for (const variant of product.variants) {
      for (const size of variant.sizes) {
        remainingStock += size.stock;
        initialStock += size.initialStock;
      }
    }
  }

  const waitlistCount = await WaitlistEntry.countDocuments({ dropSlug: drop.slug });

  return {
    ...drop,
    phase,
    productCount: products.length,
    remainingStock,
    initialStock: initialStock || drop.totalAllocation,
    waitlistCount,
  };
}

router.get("/", async (_req, res, next) => {
  try {
    const drops = await Drop.find().sort({ isFeatured: -1, startsAt: -1 }).lean();
    const enriched = await Promise.all(drops.map((d) => enrichDrop(d)));
    res.json({
      serverTime: new Date().toISOString(),
      drops: enriched,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/active", async (_req, res, next) => {
  try {
    const drops = await Drop.find().sort({ isFeatured: -1, startsAt: -1 }).lean();
    const enriched = await Promise.all(drops.map((d) => enrichDrop(d)));
    const featured =
      enriched.find((d) => d.isFeatured && d.phase === "live") ??
      enriched.find((d) => d.phase === "live") ??
      enriched.find((d) => d.isFeatured) ??
      enriched[0] ??
      null;
    const upcoming = enriched.find((d) => d.phase === "upcoming") ?? null;

    res.json({
      serverTime: new Date().toISOString(),
      featured,
      upcoming,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:slug", async (req, res, next) => {
  try {
    const drop = await Drop.findOne({ slug: req.params.slug.toLowerCase() }).lean();
    if (!drop) {
      throw new HttpError(404, "DROP_NOT_FOUND", `Drop "${req.params.slug}" was not found.`);
    }
    const enriched = await enrichDrop(drop);
    const products = await Product.find({ dropSlug: drop.slug }).sort({ isFeatured: -1, createdAt: 1 }).lean();

    res.json({
      serverTime: new Date().toISOString(),
      drop: enriched,
      products,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
