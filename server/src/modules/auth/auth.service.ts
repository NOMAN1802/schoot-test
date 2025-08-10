import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { OtpModel, UserModel } from './auth.model.js';
import { env } from '../../lib/env.js';
import { sendEmail } from '../../lib/mailer.js';

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const verifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
  newPassword: z.string().min(8),
});

function generateJwtToken(payload: { id: string; role: string }): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function registerUser(input: z.infer<typeof registerSchema>) {
  const exists = await UserModel.findOne({ email: input.email });
  if (exists) throw new Error('Email already registered');

  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await UserModel.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: 'student',
  });

  const otp = generateOtp();
  await OtpModel.create({ email: user.email, code: otp, purpose: 'verify_email', expiresAt: new Date(Date.now() + 10 * 60 * 1000) });
  await sendEmail({
    to: user.email,
    subject: 'Verify your email',
    html: `<p>Your verification code is <b>${otp}</b>. It expires in 10 minutes.</p>`,
  });

  return { id: user.id, email: user.email };
}

export async function verifyEmailOtp(input: z.infer<typeof verifyOtpSchema>) {
  const record = await OtpModel.findOne({ email: input.email, purpose: 'verify_email' }).sort({ expiresAt: -1 });
  if (!record || record.code !== input.otp || record.expiresAt.getTime() < Date.now()) {
    throw new Error('Invalid or expired OTP');
  }
  await UserModel.updateOne({ email: input.email }, { $set: { isVerified: true } });
  await OtpModel.deleteMany({ email: input.email, purpose: 'verify_email' });
  return { ok: true };
}

export async function loginUser(input: z.infer<typeof loginSchema>) {
  const user = await UserModel.findOne({ email: input.email });
  if (!user) throw new Error('Invalid credentials');
  const ok = await bcrypt.compare(input.password, user.passwordHash);
  if (!ok) throw new Error('Invalid credentials');
  if (!user.isVerified) throw new Error('Email not verified');
  const token = generateJwtToken({ id: user.id, role: user.role });
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    },
  };
}

export async function sendForgotPasswordOtp(input: z.infer<typeof forgotPasswordSchema>) {
  const user = await UserModel.findOne({ email: input.email });
  if (!user) return { ok: true }; // do not reveal
  const otp = generateOtp();
  await OtpModel.create({ email: user.email, code: otp, purpose: 'reset_password', expiresAt: new Date(Date.now() + 10 * 60 * 1000) });
  await sendEmail({
    to: user.email,
    subject: 'Reset your password',
    html: `<p>Your password reset code is <b>${otp}</b>. It expires in 10 minutes.</p>`,
  });
  return { ok: true };
}

export async function resetPassword(input: z.infer<typeof resetPasswordSchema>) {
  const record = await OtpModel.findOne({ email: input.email, purpose: 'reset_password' }).sort({ expiresAt: -1 });
  if (!record || record.code !== input.otp || record.expiresAt.getTime() < Date.now()) {
    throw new Error('Invalid or expired OTP');
  }
  const passwordHash = await bcrypt.hash(input.newPassword, 10);
  await UserModel.updateOne({ email: input.email }, { $set: { passwordHash } });
  await OtpModel.deleteMany({ email: input.email, purpose: 'reset_password' });
  return { ok: true };
}

