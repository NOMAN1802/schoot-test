import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { CertificationLevel, AssessmentResult, Question } from "../types";
 
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Generate a unique ID
export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Format date to readable string
export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

// Calculate assessment result based on answers and questions
export function calculateAssessmentResult(
  answers: Record<string, number>, 
  questions: Question[],
  step: number
): AssessmentResult {
  const totalQuestions = questions.length;
  let correctAnswers = 0;
  
  questions.forEach(question => {
    const userAnswer = answers[question.id];
    if (userAnswer === question.correctOption) {
      correctAnswers++;
    }
  });
  
  const score = (correctAnswers / totalQuestions) * 100;
  
  // Determine certification level and next step based on current step and score
  let level: CertificationLevel;
  let canProceedToNextStep = false;
  
  if (step === 1) {
    // Step 1 logic
    if (score < 25) {
      level = CertificationLevel.NONE; // Failed
    } else if (score < 50) {
      level = CertificationLevel.A1;
    } else if (score < 75) {
      level = CertificationLevel.A2;
    } else {
      level = CertificationLevel.A2;
      canProceedToNextStep = true;
    }
  } else if (step === 2) {
    // Step 2 logic
    if (score < 25) {
      level = CertificationLevel.A2; // Remain at A2
    } else if (score < 50) {
      level = CertificationLevel.B1;
    } else if (score < 75) {
      level = CertificationLevel.B2;
    } else {
      level = CertificationLevel.B2;
      canProceedToNextStep = true;
    }
  } else {
    // Step 3 logic
    if (score < 25) {
      level = CertificationLevel.B2; // Remain at B2
    } else if (score < 50) {
      level = CertificationLevel.C1;
    } else {
      level = CertificationLevel.C2;
    }
  }
  
  return {
    totalQuestions,
    correctAnswers,
    score,
    level,
    canProceedToNextStep
  };
}

// Calculate time remaining in human readable format
export function formatTimeRemaining(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
}

// Get levels for specific assessment step
export function getLevelsForStep(step: number): CertificationLevel[] {
  switch (step) {
    case 1:
      return [CertificationLevel.A1, CertificationLevel.A2];
    case 2:
      return [CertificationLevel.B1, CertificationLevel.B2];
    case 3:
      return [CertificationLevel.C1, CertificationLevel.C2];
    default:
      return [];
  }
}

// Generate random verification code for certificates
export function generateVerificationCode(): string {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

// Get color based on certification level for visual representation
export function getCertificationLevelColor(level: CertificationLevel): string {
  switch (level) {
    case CertificationLevel.A1:
      return 'bg-red-100 text-red-800 border-red-300';
    case CertificationLevel.A2:
      return 'bg-orange-100 text-orange-800 border-orange-300';
    case CertificationLevel.B1:
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case CertificationLevel.B2:
      return 'bg-green-100 text-green-800 border-green-300';
    case CertificationLevel.C1:
      return 'bg-blue-100 text-blue-800 border-blue-300';
    case CertificationLevel.C2:
      return 'bg-purple-100 text-purple-800 border-purple-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
}

// Helper function to shuffle array for randomizing questions
export function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}