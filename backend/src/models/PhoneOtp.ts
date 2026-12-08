import mongoose, { Document, Schema } from 'mongoose';

export interface IPhoneOtpDocument extends Document {
  phone: string;
  otpHash: string;
  attempts: number;
  verified: boolean;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const phoneOtpSchema = new Schema<IPhoneOtpDocument>(
  {
    phone: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    otpHash: {
      type: String,
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // MongoDB TTL index deletes expired docs automatically
    },
  },
  { timestamps: true }
);

export const PhoneOtp = mongoose.model<IPhoneOtpDocument>('PhoneOtp', phoneOtpSchema);
