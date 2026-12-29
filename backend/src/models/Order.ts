import mongoose, { Schema, type Document } from "mongoose";

export type OrderStatus = "confirmed" | "packed" | "shipped" | "delivered" | "cancelled";

export interface IOrderItem {
  productId: mongoose.Types.ObjectId;
  productSlug: string;
  sku: string;
  name: string;
  color: string;
  size: string;
  imageUrl: string;
  unitPriceInr: number;
  quantity: number;
  lineTotalInr: number;
}

export interface IStatusHistoryEntry {
  status: OrderStatus;
  note: string;
  timestamp: Date;
}

export interface IOrder extends Document {
  orderNumber: string;
  sessionId: string;
  status: OrderStatus;
  paymentMethod: "COD" | "SANDBOX_DEMO";
  paymentStatus: "pending_cod" | "demo_confirmed";
  customer: {
    fullName: string;
    email: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  items: IOrderItem[];
  couponCode?: string;
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  gstIncludedInr: number;
  totalInr: number;
  notes?: string;
  statusHistory: IStatusHistoryEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productSlug: { type: String, required: true },
    sku: { type: String, required: true },
    name: { type: String, required: true },
    color: { type: String, required: true },
    size: { type: String, required: true },
    imageUrl: { type: String, required: true },
    unitPriceInr: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotalInr: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const StatusHistorySchema = new Schema<IStatusHistoryEntry>(
  {
    status: {
      type: String,
      required: true,
      enum: ["confirmed", "packed", "shipped", "delivered", "cancelled"],
    },
    note: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    sessionId: { type: String, required: true, index: true },
    status: {
      type: String,
      required: true,
      enum: ["confirmed", "packed", "shipped", "delivered", "cancelled"],
      default: "confirmed",
    },
    paymentMethod: {
      type: String,
      required: true,
      enum: ["COD", "SANDBOX_DEMO"],
      default: "COD",
    },
    paymentStatus: {
      type: String,
      required: true,
      enum: ["pending_cod", "demo_confirmed"],
      default: "pending_cod",
    },
    customer: {
      fullName: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, required: true, trim: true },
      addressLine1: { type: String, required: true, trim: true },
      addressLine2: { type: String, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      postalCode: { type: String, required: true, trim: true },
      country: { type: String, required: true, trim: true, default: "India" },
    },
    items: { type: [OrderItemSchema], required: true },
    couponCode: { type: String, uppercase: true, trim: true },
    subtotalInr: { type: Number, required: true, min: 0 },
    discountInr: { type: Number, required: true, default: 0, min: 0 },
    shippingInr: { type: Number, required: true, default: 0, min: 0 },
    gstIncludedInr: { type: Number, required: true, default: 0, min: 0 },
    totalInr: { type: Number, required: true, min: 0 },
    notes: { type: String, trim: true },
    statusHistory: { type: [StatusHistorySchema], default: [] },
  },
  { timestamps: true }
);

OrderSchema.index({ "customer.email": 1, orderNumber: 1 });
OrderSchema.index({ createdAt: -1 });

export const Order =
  (mongoose.models.Order as mongoose.Model<IOrder>) || mongoose.model<IOrder>("Order", OrderSchema);
