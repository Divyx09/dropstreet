import mongoose, { Schema, type Document } from "mongoose";

export type ProductCategory = "Hoodies" | "Tees" | "Outerwear" | "Bottoms" | "Accessories";

export interface ISizeInventory {
  size: string;
  stock: number;
  initialStock: number;
}

export interface IProductVariant {
  color: string;
  hex: string;
  imageUrl: string;
  hoverImageUrl: string;
  sizes: ISizeInventory[];
}

export interface IProduct extends Document {
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  description: string;
  category: ProductCategory;
  dropSlug: string;
  dropStatus: "live" | "upcoming" | "core" | "archive";
  priceInr: number;
  compareAtPriceInr?: number;
  gsm?: string;
  composition: string;
  fit: string;
  careInstructions: string[];
  features: string[];
  tags: string[];
  isFeatured: boolean;
  isUpsell: boolean;
  variants: IProductVariant[];
  createdAt: Date;
  updatedAt: Date;
}

const SizeInventorySchema = new Schema<ISizeInventory>(
  {
    size: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, min: 0 },
    initialStock: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    color: { type: String, required: true, trim: true },
    hex: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true },
    hoverImageUrl: { type: String, required: true },
    sizes: { type: [SizeInventorySchema], default: [] },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    subtitle: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ["Hoodies", "Tees", "Outerwear", "Bottoms", "Accessories"],
    },
    dropSlug: { type: String, required: true, lowercase: true, trim: true, index: true },
    dropStatus: {
      type: String,
      required: true,
      enum: ["live", "upcoming", "core", "archive"],
      default: "live",
    },
    priceInr: { type: Number, required: true, min: 0 },
    compareAtPriceInr: { type: Number, min: 0 },
    gsm: { type: String },
    composition: { type: String, required: true },
    fit: { type: String, required: true },
    careInstructions: { type: [String], default: [] },
    features: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false },
    isUpsell: { type: Boolean, default: false },
    variants: { type: [ProductVariantSchema], required: true },
  },
  { timestamps: true }
);

ProductSchema.index({ category: 1, dropStatus: 1, isFeatured: -1 });
ProductSchema.index({ name: "text", subtitle: "text", description: "text", tags: "text" });

export const Product =
  (mongoose.models.Product as mongoose.Model<IProduct>) ||
  mongoose.model<IProduct>("Product", ProductSchema);
