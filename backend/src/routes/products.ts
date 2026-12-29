import { Router } from "express";
import { z } from "zod";
import { Drop } from "../models/Drop.js";
import { Product } from "../models/Product.js";
import { HttpError } from "../utils/httpError.js";

const router = Router();

const listQuerySchema = z.object({
  category: z.enum(["All", "Hoodies", "Tees", "Outerwear", "Bottoms", "Accessories"]).optional(),
  dropStatus: z.enum(["all", "live", "upcoming", "core", "archive"]).optional(),
  dropSlug: z.string().trim().optional(),
  q: z.string().trim().max(80).optional(),
  upsell: z.enum(["true", "false"]).optional(),
  sort: z.enum(["featured", "price_asc", "price_desc", "newest"]).optional(),
  excludeSlug: z.string().trim().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

function summarizeStock(product: { variants: Array<{ sizes: Array<{ stock: number; initialStock: number }> }> }) {
  let totalStock = 0;
  let initialStock = 0;
  for (const variant of product.variants) {
    for (const size of variant.sizes) {
      totalStock += size.stock;
      initialStock += size.initialStock;
    }
  }
  return { totalStock, initialStock, soldOut: totalStock === 0 };
}

router.get("/", async (req, res, next) => {
  try {
    const query = listQuerySchema.parse(req.query);
    const filter: Record<string, unknown> = {};

    if (query.category && query.category !== "All") {
      filter.category = query.category;
    }
    if (query.dropStatus && query.dropStatus !== "all") {
      filter.dropStatus = query.dropStatus;
    }
    if (query.dropSlug) {
      filter.dropSlug = query.dropSlug.toLowerCase();
    }
    if (query.upsell === "true") {
      filter.isUpsell = true;
    }
    if (query.excludeSlug) {
      filter.slug = { $ne: query.excludeSlug.toLowerCase() };
    }
    if (query.q) {
      const escaped = query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ name: regex }, { subtitle: regex }, { tags: regex }, { sku: regex }];
    }

    let sortObj: Record<string, 1 | -1> = { isFeatured: -1, createdAt: 1 };
    if (query.sort === "price_asc") sortObj = { priceInr: 1 };
    if (query.sort === "price_desc") sortObj = { priceInr: -1 };
    if (query.sort === "newest") sortObj = { createdAt: -1 };

    const products = await Product.find(filter)
      .sort(sortObj)
      .limit(query.limit ?? 50)
      .lean();

    res.json({
      serverTime: new Date().toISOString(),
      count: products.length,
      products: products.map((product) => ({
        ...product,
        ...summarizeStock(product),
      })),
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:slug", async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug.toLowerCase() }).lean();
    if (!product) {
      throw new HttpError(404, "PRODUCT_NOT_FOUND", `Product "${req.params.slug}" was not found.`);
    }

    const [drop, relatedRaw] = await Promise.all([
      Drop.findOne({ slug: product.dropSlug }).lean(),
      Product.find({
        _id: { $ne: product._id },
        $or: [{ category: { $ne: product.category } }, { dropSlug: product.dropSlug }],
      })
        .sort({ isFeatured: -1, isUpsell: -1 })
        .limit(4)
        .lean(),
    ]);

    res.json({
      serverTime: new Date().toISOString(),
      product: {
        ...product,
        ...summarizeStock(product),
      },
      drop,
      related: relatedRaw.map((item) => ({
        ...item,
        ...summarizeStock(item),
      })),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
