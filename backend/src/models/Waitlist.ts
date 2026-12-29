import mongoose, { Schema, type Document } from "mongoose";

export interface IWaitlistEntry extends Document {
  email: string;
  phone?: string;
  dropSlug: string;
  preferredSize?: string;
  createdAt: Date;
  updatedAt: Date;
}

const WaitlistSchema = new Schema<IWaitlistEntry>(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    dropSlug: { type: String, required: true, lowercase: true, trim: true },
    preferredSize: { type: String, uppercase: true, trim: true },
  },
  { timestamps: true }
);

WaitlistSchema.index({ email: 1, dropSlug: 1 }, { unique: true });

export const WaitlistEntry =
  (mongoose.models.WaitlistEntry as mongoose.Model<IWaitlistEntry>) ||
  mongoose.model<IWaitlistEntry>("WaitlistEntry", WaitlistSchema);
