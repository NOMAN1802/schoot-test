import { Assessment, AssessmentResult, Certificate } from './assessment.types';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  bio?: string;
  organization?: string;
  position?: string;
  avatar?: string;
  joinedAt: string;
  lastActive: string;
}

export interface UserStats {
  assessmentsTaken: number;
  assessmentsPassed: number;
  assessmentsFailed: number;
  averageScore: number;
  highestScore: number;
  totalTimeSpent: number; // in minutes
  certificatesEarned: number;
}

export interface UserState {
  profile: UserProfile | null;
  stats: UserStats | null;
  assessments: {
    completed: Assessment[];
    inProgress: Assessment[];
    available: Assessment[];
  };
  results: AssessmentResult[];
  certificates: Certificate[];
  isLoading: boolean;
  error: string | null;
}