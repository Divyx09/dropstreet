import mongoose, { Schema, type Document } from "mongoose";

export interface ICoupon extends Document {
  code: string;
  description: string;
  discountType: "percent" | "flat";
  value: number;
  minOrderInr: number;
  maxDiscountInr?: number;
  active: boolean;
  usageCount: number;
  usageLimit?: number;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CouponSchema = new Schema<ICoupon>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, required: true },
    discountType: { type: String, required: true, enum: ["percent", "flat"] },
    value: { type: Number, required: true, min: 1 },
    minOrderInr: { type: Number, default: 0, min: 0 },
    maxDiscountInr: { type: Number, min: 0 },
    active: { type: Boolean, default: true },
    usageCount: { type: Number, default: 0, min: 0 },
    usageLimit: { type: Number, min: 1 },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

export const Coupon =
  (mongoose.models.Coupon as mongoose.Model<ICoupon>) ||
  mongoose.model<ICoupon>("Coupon", CouponSchema);
