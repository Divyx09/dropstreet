import crypto from "crypto";
import { Router, type RequestHandler } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { Cart } from "../models/Cart.js";
import { Coupon } from "../models/Coupon.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import type { SessionRequest } from "../middleware/session.js";
import { HttpError } from "../utils/httpError.js";
import { buildCartSummary } from "../utils/pricing.js";

const router = Router();

const rateLimitFn = (
  typeof rateLimit === "function"
    ? rateLimit
    : (rateLimit as unknown as { default: (opts?: Record<string, unknown>) => RequestHandler }).default
) as (opts?: Record<string, unknown>) => RequestHandler;

const orderLimiter = rateLimitFn({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Too many checkout requests. Please wait a few minutes.",
    },
  },
});

const createOrderSchema = z.object({
  paymentMethod: z.enum(["COD", "SANDBOX_DEMO"]).default("COD"),
  customer: z.object({
    fullName: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(160),
    phone: z.string().trim().min(7).max(24),
    addressLine1: z.string().trim().min(5).max(200),
    addressLine2: z.string().trim().max(200).optional(),
    city: z.string().trim().min(2).max(80),
    state: z.string().trim().min(2).max(80),
    postalCode: z.string().trim().min(4).max(16),
    country: z.string().trim().min(2).max(60).default("India"),
  }),
  notes: z.string().trim().max(300).optional(),
});

const trackQuerySchema = z.object({
  orderNumber: z.string().trim().min(4).max(32),
  email: z.string().trim().email(),
});

function generateOrderNumber(): string {
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `DS-${year}-${suffix}`;
}

router.post("/", orderLimiter, async (req: SessionRequest, res, next) => {
  try {
    const body = createOrderSchema.parse(req.body);
    const sessionId = req.sessionId!;

    const cart = await Cart.findOne({ sessionId });
    if (!cart || cart.items.length === 0) {
      throw new HttpError(400, "EMPTY_CART", "Your bag is empty.");
    }

    const summary = await buildCartSummary(cart);
    const outOfStockItem = summary.items.find((item) => !item.inStock);
    if (outOfStockItem) {
      throw new HttpError(
        409,
        "INSUFFICIENT_STOCK",
        `${outOfStockItem.name} (${outOfStockItem.size}) only has ${outOfStockItem.availableStock} left.`
      );
    }

    // Atomically decrement stock per item; roll back on any concurrent conflict
    const decremented: Array<{ productId: string; color: string; size: string; qty: number }> = [];
    try {
      for (const item of summary.items) {
        const updated = await Product.findOneAndUpdate(
          {
            _id: item.productId,
            variants: {
              $elemMatch: {
                color: item.color,
                sizes: {
                  $elemMatch: { size: item.size, stock: { $gte: item.quantity } },
                },
              },
            },
          },
          {
            $inc: { "variants.$[v].sizes.$[s].stock": -item.quantity },
          },
          {
            arrayFilters: [
              { "v.color": item.color },
              { "s.size": item.size, "s.stock": { $gte: item.quantity } },
            ],
            new: true,
          }
        );

        if (!updated) {
          throw new HttpError(
            409,
            "STOCK_RACE_CONFLICT",
            `Sorry, "${item.name}" (${item.size}) just sold out or changed stock. Please review your bag.`
          );
        }

        decremented.push({
          productId: item.productId,
          color: item.color,
          size: item.size,
          qty: item.quantity,
        });
      }
    } catch (error) {
      // Compensating rollback for already decremented SKUs
      await Promise.all(
        decremented.map((entry) =>
          Product.updateOne(
            { _id: entry.productId },
            { $inc: { "variants.$[v].sizes.$[s].stock": entry.qty } },
            { arrayFilters: [{ "v.color": entry.color }, { "s.size": entry.size }] }
          )
        )
      );
      throw error;
    }

    const orderNumber = generateOrderNumber();
    const order = await Order.create({
      orderNumber,
      sessionId,
      status: "confirmed",
      paymentMethod: body.paymentMethod,
      paymentStatus: body.paymentMethod === "COD" ? "pending_cod" : "demo_confirmed",
      customer: {
        ...body.customer,
        email: body.customer.email.toLowerCase(),
      },
      items: summary.items.map((item) => ({
        productId: item.productId,
        productSlug: item.productSlug,
        sku: item.sku,
        name: item.name,
        color: item.color,
        size: item.size,
        imageUrl: item.imageUrl,
        unitPriceInr: item.unitPriceInr,
        quantity: item.quantity,
        lineTotalInr: item.lineTotalInr,
      })),
      couponCode: summary.coupon?.code,
      subtotalInr: summary.subtotalInr,
      discountInr: summary.discountInr,
      shippingInr: summary.shippingInr,
      gstIncludedInr: summary.gstIncludedInr,
      totalInr: summary.totalInr,
      notes: body.notes,
      statusHistory: [
        {
          status: "confirmed",
          note:
            body.paymentMethod === "COD"
              ? "Order confirmed with Cash on Delivery."
              : "Order confirmed (sandbox demo mode — no card charged).",
          timestamp: new Date(),
        },
      ],
    });

    if (summary.coupon?.code) {
      await Coupon.updateOne({ code: summary.coupon.code }, { $inc: { usageCount: 1 } });
    }

    cart.items = [];
    cart.couponCode = undefined;
    await cart.save();

    res.status(201).json({
      order,
      serverTime: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

router.get("/track", async (req, res, next) => {
  try {
    const query = trackQuerySchema.parse(req.query);
    const order = await Order.findOne({
      orderNumber: query.orderNumber.toUpperCase(),
      "customer.email": query.email.toLowerCase(),
    }).lean();

    if (!order) {
      throw new HttpError(
        404,
        "ORDER_NOT_FOUND",
        "No matching order was found for that order number and email."
      );
    }

    res.json({
      order,
      serverTime: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
