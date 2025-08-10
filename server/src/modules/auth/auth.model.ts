import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'student' | 'admin' | 'superadmin';
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['student', 'admin', 'superadmin'], default: 'student' },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const UserModel: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', userSchema);

export interface IOtp extends Document {
  email: string;
  code: string;
  purpose: 'verify_email' | 'reset_password' | 'login_otp';
  expiresAt: Date;
}

const otpSchema = new Schema<IOtp>({
  email: { type: String, required: true, lowercase: true, index: true },
  code: { type: String, required: true },
  purpose: { type: String, enum: ['verify_email', 'reset_password', 'login_otp'], required: true },
  expiresAt: { type: Date, required: true, index: { expires: '0s' } },
});

otpSchema.index({ email: 1, purpose: 1 });

export const OtpModel: Model<IOtp> = mongoose.models.Otp || mongoose.model<IOtp>('Otp', otpSchema);

