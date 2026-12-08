import mongoose, { Document, Schema } from 'mongoose';

export type PlanSlug = 'monthly' | 'quarterly' | 'annual';
export type PlanCheckoutSlug =
  | 'monthly-access'
  | 'quarterly-transform'
  | 'apex-black-annual';

export interface IPlanDocument extends Document {
  name: string;
  slug: PlanSlug;
  checkoutSlug: PlanCheckoutSlug;
  durationDays: 30 | 90 | 365;
  priceINR: 4999 | 12999 | 39999;
  tagline: string;
  features: string[];
  isPopular: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const planSchema = new Schema<IPlanDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      enum: ['monthly', 'quarterly', 'annual'],
    },
    checkoutSlug: {
      type: String,
      required: true,
      unique: true,
      enum: ['monthly-access', 'quarterly-transform', 'apex-black-annual'],
    },
    durationDays: {
      type: Number,
      required: true,
      enum: [30, 90, 365],
    },
    priceINR: {
      type: Number,
      required: true,
      enum: [4999, 12999, 39999],
    },
    tagline: {
      type: String,
      required: true,
    },
    features: {
      type: [String],
      default: [],
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Plan = mongoose.model<IPlanDocument>('Plan', planSchema);
