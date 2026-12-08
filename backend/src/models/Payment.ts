import mongoose, { Document, Schema, Types } from 'mongoose';

export type PaymentStatus = 'created' | 'paid' | 'failed';

export interface IPaymentDocument extends Document {
  userId: Types.ObjectId;
  planId: Types.ObjectId;
  planName: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  amountINR: number;
  gstAmountINR: number;
  gstin?: string;
  status: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPaymentDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    planId: {
      type: Schema.Types.ObjectId,
      ref: 'Plan',
      required: true,
    },
    planName: {
      type: String,
      required: true,
    },
    razorpayOrderId: {
      type: String,
      required: true,
      unique: true,
    },
    razorpayPaymentId: {
      type: String,
      default: undefined,
    },
    razorpaySignature: {
      type: String,
      default: undefined,
    },
    amountINR: {
      type: Number,
      required: true,
    },
    gstAmountINR: {
      type: Number,
      required: true,
    },
    gstin: {
      type: String,
      default: undefined,
      trim: true,
    },
    status: {
      type: String,
      enum: ['created', 'paid', 'failed'],
      default: 'created',
    },
  },
  {
    timestamps: true,
  }
);

export const Payment = mongoose.model<IPaymentDocument>('Payment', paymentSchema);
