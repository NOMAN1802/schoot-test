export type CompetencyLevel = 'beginner' | 'intermediate' | 'advanced';
export type AssessmentStatus = 'not_started' | 'in_progress' | 'completed' | 'expired';
export type QuestionType = 'multiple_choice' | 'single_choice' | 'text_input';

export interface Option {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  options: Option[];
  competency: string;
  level: CompetencyLevel;
  points: number;
}

export interface Answer {
  questionId: string;
  selectedOptions?: string[];
  textAnswer?: string;
}

export interface Assessment {
  id: string;
  title: string;
  description: string;
  timeLimit: number; // in minutes
  questions: Question[];
  level: CompetencyLevel;
  passingScore: number;
  totalScore: number;
  status: AssessmentStatus;
  startedAt?: string;
  completedAt?: string;
}

export interface AssessmentResult {
  id: string;
  assessmentId: string;
  userId: string;
  score: number;
  passingScore: number;
  status: 'passed' | 'failed';
  answers: Answer[];
  timeSpent: number; // in seconds
  createdAt: string;
  certificate?: Certificate;
}

export interface Certificate {
  id: string;
  resultId: string;
  userId: string;
  assessmentId: string;
  issueDate: string;
  expiryDate?: string;
  competency: string;
  level: CompetencyLevel;
  verificationCode: string;
}

export interface AssessmentState {
  availableAssessments: Assessment[];
  currentAssessment: Assessment | null;
  currentQuestion: number;
  answers: Answer[];
  timeRemaining: number;
  result: AssessmentResult | null;
  isLoading: boolean;
  error: string | null;
}