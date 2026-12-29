import crypto from "crypto";
import { Router } from "express";
import { z } from "zod";
import { Cart } from "../models/Cart.js";
import { Coupon } from "../models/Coupon.js";
import { Product } from "../models/Product.js";
import type { SessionRequest } from "../middleware/session.js";
import { HttpError } from "../utils/httpError.js";
import { buildCartSummary, evaluateCouponDiscount } from "../utils/pricing.js";

const router = Router();

const addItemSchema = z.object({
  productSlug: z.string().trim().min(1),
  color: z.string().trim().min(1),
  size: z.string().trim().min(1),
  quantity: z.number().int().min(1).max(10).default(1),
});

const updateItemSchema = z.object({
  quantity: z.number().int().min(0).max(10),
});

const couponSchema = z.object({
  code: z.string().trim().min(2).max(32),
});

async function getOrCreateCart(sessionId: string) {
  let cart = await Cart.findOne({ sessionId });
  if (!cart) {
    cart = await Cart.create({ sessionId, items: [] });
  }
  return cart;
}

router.get("/", async (req: SessionRequest, res, next) => {
  try {
    const cart = await getOrCreateCart(req.sessionId!);
    const summary = await buildCartSummary(cart);
    res.json(summary);
  } catch (error) {
    next(error);
  }
});

router.post("/items", async (req: SessionRequest, res, next) => {
  try {
    const body = addItemSchema.parse(req.body);
    const product = await Product.findOne({ slug: body.productSlug.toLowerCase() });
    if (!product) {
      throw new HttpError(404, "PRODUCT_NOT_FOUND", "This piece is no longer in the catalog.");
    }
    if (product.dropStatus === "upcoming") {
      throw new HttpError(
        409,
        "DROP_NOT_LIVE",
        "This item belongs to an upcoming drop. Join the waitlist for early access."
      );
    }

    const variant = product.variants.find((v) => v.color.toLowerCase() === body.color.toLowerCase());
    if (!variant) {
      throw new HttpError(400, "VARIANT_NOT_FOUND", `Color "${body.color}" is unavailable for this item.`);
    }

    const sizeEntry = variant.sizes.find((s) => s.size.toLowerCase() === body.size.toLowerCase());
    if (!sizeEntry) {
      throw new HttpError(400, "SIZE_NOT_FOUND", `Size "${body.size}" is unavailable for this colorway.`);
    }
    if (sizeEntry.stock <= 0) {
      throw new HttpError(409, "OUT_OF_STOCK", `Size ${sizeEntry.size} in ${variant.color} is sold out.`);
    }

    const cart = await getOrCreateCart(req.sessionId!);
    const existing = cart.items.find(
      (item) =>
        String(item.productId) === String(product._id) &&
        item.color === variant.color &&
        item.size === sizeEntry.size
    );

    const targetQty = (existing?.quantity ?? 0) + body.quantity;
    if (targetQty > sizeEntry.stock) {
      throw new HttpError(
        409,
        "INSUFFICIENT_STOCK",
        `Only ${sizeEntry.stock} unit${sizeEntry.stock === 1 ? "" : "s"} left in size ${sizeEntry.size}.`
      );
    }
    if (targetQty > 10) {
      throw new HttpError(400, "MAX_QUANTITY_EXCEEDED", "Maximum 10 units per drop piece per order.");
    }

    if (existing) {
      existing.quantity = targetQty;
      existing.unitPriceInr = product.priceInr;
      existing.imageUrl = variant.imageUrl;
    } else {
      cart.items.push({
        itemId: crypto.randomBytes(6).toString("hex"),
        productId: product._id as typeof cart.items[number]["productId"],
        productSlug: product.slug,
        sku: product.sku,
        name: product.name,
        color: variant.color,
        colorHex: variant.hex,
        size: sizeEntry.size,
        imageUrl: variant.imageUrl,
        unitPriceInr: product.priceInr,
        quantity: body.quantity,
      });
    }

    await cart.save();
    const summary = await buildCartSummary(cart);
    res.status(201).json(summary);
  } catch (error) {
    next(error);
  }
});

router.patch("/items/:itemId", async (req: SessionRequest, res, next) => {
  try {
    const body = updateItemSchema.parse(req.body);
    const cart = await getOrCreateCart(req.sessionId!);
    const item = cart.items.find((entry) => entry.itemId === req.params.itemId);
    if (!item) {
      throw new HttpError(404, "CART_ITEM_NOT_FOUND", "Item not found in your bag.");
    }

    if (body.quantity === 0) {
      cart.items = cart.items.filter((entry) => entry.itemId !== req.params.itemId);
    } else {
      const product = await Product.findById(item.productId).lean();
      const variant = product?.variants.find((v) => v.color === item.color);
      const sizeEntry = variant?.sizes.find((s) => s.size === item.size);
      const available = sizeEntry?.stock ?? 0;

      if (body.quantity > available) {
        throw new HttpError(
          409,
          "INSUFFICIENT_STOCK",
          `Only ${available} unit${available === 1 ? "" : "s"} left in size ${item.size}.`
        );
      }
      item.quantity = body.quantity;
    }

    await cart.save();
    const summary = await buildCartSummary(cart);
    res.json(summary);
  } catch (error) {
    next(error);
  }
});

router.delete("/items/:itemId", async (req: SessionRequest, res, next) => {
  try {
    const cart = await getOrCreateCart(req.sessionId!);
    cart.items = cart.items.filter((entry) => entry.itemId !== req.params.itemId);
    await cart.save();
    const summary = await buildCartSummary(cart);
    res.json(summary);
  } catch (error) {
    next(error);
  }
});

router.post("/coupon", async (req: SessionRequest, res, next) => {
  try {
    const body = couponSchema.parse(req.body);
    const normalized = body.code.toUpperCase();
    const cart = await getOrCreateCart(req.sessionId!);
    const current = await buildCartSummary(cart);

    if (current.subtotalInr === 0) {
      throw new HttpError(400, "EMPTY_CART", "Add items to your bag before applying a promo code.");
    }

    const coupon = await Coupon.findOne({ code: normalized });
    if (!coupon) {
      throw new HttpError(404, "COUPON_NOT_FOUND", `Promo code "${normalized}" was not found.`);
    }

    const evaluated = evaluateCouponDiscount(coupon, current.subtotalInr);
    if (!evaluated.valid) {
      throw new HttpError(400, "COUPON_INVALID", evaluated.reason ?? "Coupon cannot be applied.");
    }

    cart.couponCode = coupon.code;
    await cart.save();
    const summary = await buildCartSummary(cart);
    res.json(summary);
  } catch (error) {
    next(error);
  }
});

router.delete("/coupon", async (req: SessionRequest, res, next) => {
  try {
    const cart = await getOrCreateCart(req.sessionId!);
    cart.couponCode = undefined;
    await cart.save();
    const summary = await buildCartSummary(cart);
    res.json(summary);
  } catch (error) {
    next(error);
  }
});

router.delete("/", async (req: SessionRequest, res, next) => {
  try {
    const cart = await getOrCreateCart(req.sessionId!);
    cart.items = [];
    cart.couponCode = undefined;
    await cart.save();
    const summary = await buildCartSummary(cart);
    res.json(summary);
  } catch (error) {
    next(error);
  }
});

export default router;
