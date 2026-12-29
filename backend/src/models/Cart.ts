import mongoose, { Schema, type Document } from "mongoose";

export interface ICartItem {
  itemId: string;
  productId: mongoose.Types.ObjectId;
  productSlug: string;
  sku: string;
  name: string;
  color: string;
  colorHex: string;
  size: string;
  imageUrl: string;
  unitPriceInr: number;
  quantity: number;
}

export interface ICart extends Document {
  sessionId: string;
  items: ICartItem[];
  couponCode?: string;
  updatedAt: Date;
  createdAt: Date;
}

const CartItemSchema = new Schema<ICartItem>(
  {
    itemId: { type: String, required: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productSlug: { type: String, required: true },
    sku: { type: String, required: true },
    name: { type: String, required: true },
    color: { type: String, required: true },
    colorHex: { type: String, required: true },
    size: { type: String, required: true },
    imageUrl: { type: String, required: true },
    unitPriceInr: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 10 },
  },
  { _id: false }
);

const CartSchema = new Schema<ICart>(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    items: { type: [CartItemSchema], default: [] },
    couponCode: { type: String, uppercase: true, trim: true },
  },
  { timestamps: true }
);

// Auto-expire abandoned carts after 30 days
CartSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

export const Cart =
  (mongoose.models.Cart as mongoose.Model<ICart>) || mongoose.model<ICart>("Cart", CartSchema);
