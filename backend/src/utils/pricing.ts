import { env } from "../config/env.js";
import type { ICart } from "../models/Cart.js";
import { Coupon, type ICoupon } from "../models/Coupon.js";
import { Product } from "../models/Product.js";

export interface PricedCartItem {
  itemId: string;
  productId: string;
  productSlug: string;
  sku: string;
  name: string;
  color: string;
  colorHex: string;
  size: string;
  imageUrl: string;
  unitPriceInr: number;
  quantity: number;
  lineTotalInr: number;
  availableStock: number;
  inStock: boolean;
}

export interface CartSummary {
  sessionId: string;
  items: PricedCartItem[];
  itemCount: number;
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  freeShippingThresholdInr: number;
  remainingForFreeShippingInr: number;
  gstIncludedInr: number;
  totalInr: number;
  coupon: {
    code: string;
    description: string;
    discountType: "percent" | "flat";
    value: number;
  } | null;
  couponWarning?: string;
  currencyRates: {
    INR: number;
    USD: number;
  };
  serverTime: string;
}

export function evaluateCouponDiscount(coupon: ICoupon, subtotalInr: number): {
  valid: boolean;
  discountInr: number;
  reason?: string;
} {
  if (!coupon.active) {
    return { valid: false, discountInr: 0, reason: `Code ${coupon.code} is no longer active.` };
  }
  if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
    return { valid: false, discountInr: 0, reason: `Code ${coupon.code} has expired.` };
  }
  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
    return { valid: false, discountInr: 0, reason: `Code ${coupon.code} has reached its usage limit.` };
  }
  if (subtotalInr < coupon.minOrderInr) {
    return {
      valid: false,
      discountInr: 0,
      reason: `Add ₹${(coupon.minOrderInr - subtotalInr).toLocaleString("en-IN")} more to apply ${coupon.code}.`,
    };
  }

  let discount =
    coupon.discountType === "percent"
      ? Math.round((subtotalInr * coupon.value) / 100)
      : Math.round(coupon.value);

  if (coupon.maxDiscountInr && discount > coupon.maxDiscountInr) {
    discount = coupon.maxDiscountInr;
  }
  discount = Math.min(discount, subtotalInr);

  return { valid: true, discountInr: discount };
}

export async function buildCartSummary(cart: ICart): Promise<CartSummary> {
  const productIds = cart.items.map((item) => item.productId);
  const products = productIds.length
    ? await Product.find({ _id: { $in: productIds } }).lean()
    : [];
  const productMap = new Map(products.map((product) => [String(product._id), product]));

  const pricedItems: PricedCartItem[] = [];
  let subtotalInr = 0;
  let itemCount = 0;

  for (const item of cart.items) {
    const product = productMap.get(String(item.productId));
    const variant = product?.variants.find((v) => v.color === item.color);
    const sizeEntry = variant?.sizes.find((s) => s.size === item.size);
    const availableStock = sizeEntry?.stock ?? 0;
    const authoritativePrice = product?.priceInr ?? item.unitPriceInr;
    const lineTotalInr = authoritativePrice * item.quantity;

    pricedItems.push({
      itemId: item.itemId,
      productId: String(item.productId),
      productSlug: product?.slug ?? item.productSlug,
      sku: product?.sku ?? item.sku,
      name: product?.name ?? item.name,
      color: item.color,
      colorHex: variant?.hex ?? item.colorHex,
      size: item.size,
      imageUrl: variant?.imageUrl ?? item.imageUrl,
      unitPriceInr: authoritativePrice,
      quantity: item.quantity,
      lineTotalInr,
      availableStock,
      inStock: availableStock >= item.quantity,
    });

    subtotalInr += lineTotalInr;
    itemCount += item.quantity;
  }

  let discountInr = 0;
  let couponInfo: CartSummary["coupon"] = null;
  let couponWarning: string | undefined;

  if (cart.couponCode && subtotalInr > 0) {
    const coupon = await Coupon.findOne({ code: cart.couponCode });
    if (coupon) {
      const evaluated = evaluateCouponDiscount(coupon, subtotalInr);
      if (evaluated.valid) {
        discountInr = evaluated.discountInr;
        couponInfo = {
          code: coupon.code,
          description: coupon.description,
          discountType: coupon.discountType,
          value: coupon.value,
        };
      } else {
        couponWarning = evaluated.reason;
      }
    } else {
      couponWarning = `Code ${cart.couponCode} is not valid.`;
    }
  }

  const netMerchandise = Math.max(0, subtotalInr - discountInr);
  const shippingInr =
    netMerchandise === 0 || netMerchandise >= env.freeShippingThresholdInr
      ? 0
      : env.standardShippingInr;
  const totalInr = netMerchandise + shippingInr;
  // Indian apparel standard inclusive GST display estimate (12%)
  const gstIncludedInr = Math.round(totalInr - totalInr / 1.12);
  const remainingForFreeShippingInr = Math.max(0, env.freeShippingThresholdInr - netMerchandise);

  return {
    sessionId: cart.sessionId,
    items: pricedItems,
    itemCount,
    subtotalInr,
    discountInr,
    shippingInr,
    freeShippingThresholdInr: env.freeShippingThresholdInr,
    remainingForFreeShippingInr,
    gstIncludedInr,
    totalInr,
    coupon: couponInfo,
    ...(couponWarning ? { couponWarning } : {}),
    currencyRates: {
      INR: 1,
      USD: Number((1 / env.usdExchangeRate).toFixed(6)),
    },
    serverTime: new Date().toISOString(),
  };
}
