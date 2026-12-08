import mongoose, { Document, Schema, Types } from 'mongoose';
import bcrypt from 'bcryptjs';

export type MembershipStatusType = 'active' | 'expired' | 'none';
export type UserRole = 'member' | 'admin';
export type AuthProvider = 'local' | 'google' | 'phone';

export interface IActiveMembership {
  planId: Types.ObjectId | null;
  planSlug: string | null;
  planName: string | null;
  startDate: Date | null;
  endDate: Date | null;
  status: MembershipStatusType;
  qrToken: string | null;
}

export interface ISafeUser {
  _id: string;
  name: string;
  email: string;
  phone: string;
  phoneVerified: boolean;
  role: UserRole;
  membership: {
    planSlug: string | null;
    planName: string | null;
    status: MembershipStatusType;
    startDate: string | null;
    endDate: string | null;
    qrToken: string | null;
  };
}

export interface IUserDocument extends Document {
  name: string;
  email: string;
  phone: string;
  phoneVerified: boolean;
  password?: string;
  googleId?: string;
  authProvider: AuthProvider;
  role: UserRole;
  activeMembership: IActiveMembership;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
  toSafeJSON(): ISafeUser;
}

const activeMembershipSchema = new Schema<IActiveMembership>(
  {
    planId: { type: Schema.Types.ObjectId, ref: 'Plan', default: null },
    planSlug: { type: String, default: null },
    planName: { type: String, default: null },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    status: {
      type: String,
      enum: ['active', 'expired', 'none'],
      default: 'none',
    },
    qrToken: { type: String, default: null },
  },
  { _id: false }
);

const userSchema = new Schema<IUserDocument>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    phoneVerified: {
      type: Boolean,
      default: false,
    },
    password: {
      type: String,
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    googleId: {
      type: String,
      sparse: true,
      index: true,
    },
    authProvider: {
      type: String,
      enum: ['local', 'google', 'phone'],
      default: 'local',
    },
    role: {
      type: String,
      enum: ['member', 'admin'],
      default: 'member',
    },
    activeMembership: {
      type: activeMembershipSchema,
      default: () => ({
        planId: null,
        planSlug: null,
        planName: null,
        startDate: null,
        endDate: null,
        status: 'none',
        qrToken: null,
      }),
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeJSON = function (): ISafeUser {
  const m = this.activeMembership || {
    planSlug: null,
    planName: null,
    status: 'none' as const,
    startDate: null,
    endDate: null,
    qrToken: null,
  };

  return {
    _id: String(this._id),
    name: this.name,
    email: this.email,
    phone: this.phone || '',
    phoneVerified: Boolean(this.phoneVerified),
    role: this.role,
    membership: {
      planSlug: m.planSlug ?? null,
      planName: m.planName ?? null,
      status: m.status ?? 'none',
      startDate: m.startDate ? new Date(m.startDate).toISOString() : null,
      endDate: m.endDate ? new Date(m.endDate).toISOString() : null,
      qrToken: m.qrToken ?? null,
    },
  };
};

export const User = mongoose.model<IUserDocument>('User', userSchema);
