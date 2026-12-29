import mongoose, { Schema, type Document } from "mongoose";

export interface ILookbookHotspot {
  productSlug: string;
  label: string;
  xPercent: number;
  yPercent: number;
}

export interface ILookbookPlate {
  plateNumber: string;
  title: string;
  caption: string;
  imageUrl: string;
  hotspots: ILookbookHotspot[];
}

export interface IDrop extends Document {
  slug: string;
  code: string;
  name: string;
  tagline: string;
  description: string;
  heroImage: string;
  startsAt: Date;
  endsAt: Date;
  isFeatured: boolean;
  isArchive: boolean;
  totalAllocation: number;
  lookbook: ILookbookPlate[];
  createdAt: Date;
  updatedAt: Date;
}

const HotspotSchema = new Schema<ILookbookHotspot>(
  {
    productSlug: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    xPercent: { type: Number, required: true, min: 5, max: 95 },
    yPercent: { type: Number, required: true, min: 5, max: 95 },
  },
  { _id: false }
);

const LookbookPlateSchema = new Schema<ILookbookPlate>(
  {
    plateNumber: { type: String, required: true },
    title: { type: String, required: true },
    caption: { type: String, required: true },
    imageUrl: { type: String, required: true },
    hotspots: { type: [HotspotSchema], default: [] },
  },
  { _id: false }
);

const DropSchema = new Schema<IDrop>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    code: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    tagline: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    heroImage: { type: String, required: true },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    isFeatured: { type: Boolean, default: false },
    isArchive: { type: Boolean, default: false },
    totalAllocation: { type: Number, default: 250, min: 0 },
    lookbook: { type: [LookbookPlateSchema], default: [] },
  },
  { timestamps: true }
);

DropSchema.index({ isFeatured: -1, startsAt: -1 });

export const Drop =
  (mongoose.models.Drop as mongoose.Model<IDrop>) || mongoose.model<IDrop>("Drop", DropSchema);
