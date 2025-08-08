// User related types
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  certificationLevel?: CertificationLevel;
  createdAt: string;
  updatedAt: string;
}

export enum UserRole {
  ADMIN = 'admin',
  STUDENT = 'student',
  SUPERVISOR = 'supervisor',
}

export enum CertificationLevel {
  NONE = 'none',
  A1 = 'a1',
  A2 = 'a2',
  B1 = 'b1',
  B2 = 'b2',
  C1 = 'c1',
  C2 = 'c2',
}

// Auth related types
export interface AuthState {
  user: User | null;
  token: string | null; // access token
  refreshToken?: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  name: string;
  role: UserRole;
}

export interface OtpVerificationPayload {
  email: string;
  otp: string;
}

export interface ResetPasswordPayload {
  userId: string;
  otp: string;
  newPassword: string;
}

// Question related types
export interface Question {
  id: string;
  text: string;
  options: string[];
  correctOption: number;
  competency: string;
  level: CertificationLevel;
}

// Assessment related types
export interface Assessment {
  id: string;
  userId: string;
  startTime: string;
  endTime: string | null;
  currentStep: number;
  stepId?: string; // backend step identifier (Mongo ID)
  completedSteps: number[];
  timeRemaining: number;
  questions: AssessmentQuestion[];
  answers: Record<string, number>;
  status: AssessmentStatus;
  results: AssessmentResult | null;
}

export interface AssessmentQuestion {
  id: string;
  questionId: string;
}

export enum AssessmentStatus {
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  EXPIRED = 'expired',
  FAILED = 'failed',
}

export interface AssessmentResult {
  totalQuestions: number;
  correctAnswers: number;
  score: number;
  level: CertificationLevel;
  canProceedToNextStep: boolean;
}

// Timer related types
export interface TimerState {
  timeRemaining: number;
  isActive: boolean;
}

// Certificate related types
export interface Certificate {
  id: string;
  userId: string;
  userName: string;
  level: CertificationLevel;
  issueDate: string;
  verificationCode: string;
}