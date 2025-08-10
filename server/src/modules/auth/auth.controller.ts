import { Request, Response } from 'express';
import httpStatus from 'http-status';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailOtp,
  sendForgotPasswordOtp,
  registerUser,
  loginUser,
  verifyOtpSchema,
} from './auth.service.js';

export async function register(req: Request, res: Response) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(httpStatus.BAD_REQUEST).json({ message: 'Invalid input', errors: parsed.error.flatten().fieldErrors });
  try {
    const result = await registerUser(parsed.data);
    return res.status(httpStatus.CREATED).json({ message: 'Registered. Check email for OTP.', data: result });
  } catch (e: any) {
    return res.status(httpStatus.BAD_REQUEST).json({ message: e.message || 'Registration failed' });
  }
}

export async function verifyEmail(req: Request, res: Response) {
  const parsed = verifyOtpSchema.safeParse(req.body);
  if (!parsed.success) return res.status(httpStatus.BAD_REQUEST).json({ message: 'Invalid input', errors: parsed.error.flatten().fieldErrors });
  try {
    const result = await verifyEmailOtp(parsed.data);
    return res.status(httpStatus.OK).json({ message: 'Email verified', data: result });
  } catch (e: any) {
    return res.status(httpStatus.BAD_REQUEST).json({ message: e.message || 'Verification failed' });
  }
}

export async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(httpStatus.BAD_REQUEST).json({ message: 'Invalid input', errors: parsed.error.flatten().fieldErrors });
  try {
    const result = await loginUser(parsed.data);
    return res.status(httpStatus.OK).json({ message: 'Login successful', data: result });
  } catch (e: any) {
    return res.status(httpStatus.UNAUTHORIZED).json({ message: e.message || 'Login failed' });
  }
}

export async function forgotPassword(req: Request, res: Response) {
  const parsed = forgotPasswordSchema.safeParse(req.body);
  if (!parsed.success) return res.status(httpStatus.BAD_REQUEST).json({ message: 'Invalid input', errors: parsed.error.flatten().fieldErrors });
  try {
    const result = await sendForgotPasswordOtp(parsed.data);
    return res.status(httpStatus.OK).json({ message: 'If the email exists, an OTP has been sent.', data: result });
  } catch (e: any) {
    return res.status(httpStatus.BAD_REQUEST).json({ message: e.message || 'Request failed' });
  }
}

export async function resetPasswordController(req: Request, res: Response) {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) return res.status(httpStatus.BAD_REQUEST).json({ message: 'Invalid input', errors: parsed.error.flatten().fieldErrors });
  try {
    const result = await (await import('./auth.service.js')).resetPassword(parsed.data);
    return res.status(httpStatus.OK).json({ message: 'Password updated', data: result });
  } catch (e: any) {
    return res.status(httpStatus.BAD_REQUEST).json({ message: e.message || 'Reset failed' });
  }
}

