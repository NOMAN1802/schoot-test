export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin' | 'superadmin';
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface ResetPasswordData {
  email: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}

export interface OTPVerificationData {
  email: string;
  otp: string;
}

export interface ForgotPasswordData {
  email: string;
}