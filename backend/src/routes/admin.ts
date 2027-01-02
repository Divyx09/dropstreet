import { Router, type RequestHandler } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import {
  isAdminAuthConfigured,
  requireAdmin,
  signAdminToken,
  verifyAdminPassword,
} from "../middleware/auth.js";
import { Drop } from "../models/Drop.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { WaitlistEntry } from "../models/Waitlist.js";
import { HttpError } from "../utils/httpError.js";

const router = Router();

const rateLimitFn = (
  typeof rateLimit === "function"
    ? rateLimit
    : (rateLimit as unknown as { default: (opts?: Record<string, unknown>) => RequestHandler }).default
) as (opts?: Record<string, unknown>) => RequestHandler;

const loginLimiter = rateLimitFn({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
});

const loginSchema = z.object({
  password: z.string().min(1),
});

const updateDropSchema = z.object({
  startsAt: z.string().datetime().optional(),
  endsAt: z.string().datetime().optional(),
  isFeatured: z.boolean().optional(),
  isArchive: z.boolean().optional(),
  tagline: z.string().trim().min(2).max(160).optional(),
});

const updateStockSchema = z.object({
  color: z.string().trim().min(1),
  size: z.string().trim().min(1),
  stock: z.number().int().min(0).max(999),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(["confirmed", "packed", "shipped", "delivered", "cancelled"]),
  note: z.string().trim().max(240).optional(),
});

router.get("/config", (_req, res) => {
  res.json({ configured: isAdminAuthConfigured() });
});

router.post("/login", loginLimiter, (req, res, next) => {
  try {
    if (!isAdminAuthConfigured()) {
      throw new HttpError(
        503,
        "ADMIN_AUTH_NOT_CONFIGURED",
        "Set ADMIN_PASSWORD (min 6 chars) and JWT_SECRET (min 16 chars) in backend .env to enable Admin Ops."
      );
    }
    const body = loginSchema.parse(req.body);
    if (!verifyAdminPassword(body.password)) {
      throw new HttpError(401, "INVALID_CREDENTIALS", "Incorrect admin password.");
    }
    const token = signAdminToken();
    res.json({ token, expiresIn: "12h" });
  } catch (error) {
    next(error);
  }
});

router.use(requireAdmin);

router.get("/overview", async (_req, res, next) => {
  try {
    const [drops, products, orders, waitlist] = await Promise.all([
      Drop.find().sort({ isFeatured: -1, startsAt: -1 }).lean(),
      Product.find().sort({ category: 1, name: 1 }).lean(),
      Order.find().sort({ createdAt: -1 }).limit(100).lean(),
      WaitlistEntry.find().sort({ createdAt: -1 }).limit(100).lean(),
    ]);

    const grossRevenueInr = orders
      .filter((order) => order.status !== "cancelled")
      .reduce((sum, order) => sum + order.totalInr, 0);

    let totalUnitsRemaining = 0;
    let totalUnitsInitial = 0;
    for (const product of products) {
      for (const variant of product.variants) {
        for (const size of variant.sizes) {
          totalUnitsRemaining += size.stock;
          totalUnitsInitial += size.initialStock;
        }
      }
    }

    res.json({
      serverTime: new Date().toISOString(),
      metrics: {
        orderCount: orders.length,
        grossRevenueInr,
        waitlistCount: waitlist.length,
        productCount: products.length,
        totalUnitsRemaining,
        totalUnitsInitial,
      },
      drops,
      products,
      orders,
      waitlist,
    });
  } catch (error) {
    next(error);
  }
});

router.patch("/drops/:id", async (req, res, next) => {
  try {
    const body = updateDropSchema.parse(req.body);
    const update: Record<string, unknown> = {};
    if (body.startsAt) update.startsAt = new Date(body.startsAt);
    if (body.endsAt) update.endsAt = new Date(body.endsAt);
    if (typeof body.isFeatured === "boolean") update.isFeatured = body.isFeatured;
    if (typeof body.isArchive === "boolean") update.isArchive = body.isArchive;
    if (body.tagline) update.tagline = body.tagline;

    const drop = await Drop.findByIdAndUpdate(req.params.id, { $set: update }, { new: true });
    if (!drop) {
      throw new HttpError(404, "DROP_NOT_FOUND", "Drop not found.");
    }
    res.json({ drop, serverTime: new Date().toISOString() });
  } catch (error) {
    next(error);
  }
});

router.patch("/products/:id/stock", async (req, res, next) => {
  try {
    const body = updateStockSchema.parse(req.body);
    const product = await Product.findById(req.params.id);
    if (!product) {
      throw new HttpError(404, "PRODUCT_NOT_FOUND", "Product not found.");
    }
    const variant = product.variants.find((v) => v.color === body.color);
    if (!variant) {
      throw new HttpError(404, "VARIANT_NOT_FOUND", "Variant color not found.");
    }
    const sizeEntry = variant.sizes.find((s) => s.size === body.size);
    if (!sizeEntry) {
      throw new HttpError(404, "SIZE_NOT_FOUND", "Size not found.");
    }

    sizeEntry.stock = body.stock;
    if (body.stock > sizeEntry.initialStock) {
      sizeEntry.initialStock = body.stock;
    }
    await product.save();
    res.json({ product });
  } catch (error) {
    next(error);
  }
});

router.patch("/orders/:id/status", async (req, res, next) => {
  try {
    const body = updateOrderStatusSchema.parse(req.body);
    const order = await Order.findById(req.params.id);
    if (!order) {
      throw new HttpError(404, "ORDER_NOT_FOUND", "Order not found.");
    }
    order.status = body.status;
    order.statusHistory.push({
      status: body.status,
      note: body.note || `Order status updated to ${body.status}.`,
      timestamp: new Date(),
    });
    await order.save();
    res.json({ order });
  } catch (error) {
    next(error);
  }
});

export default router;
