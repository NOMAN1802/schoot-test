import { CompetencyLevel } from './assessment.types';

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  assessmentsTaken: number;
  passRate: number;
  certificatesIssued: number;
  averageScore: number;
}

export interface UserManagementFilters {
  role?: string;
  status?: 'active' | 'inactive';
  searchQuery?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface QuestionManagementFilters {
  competency?: string;
  level?: CompetencyLevel;
  type?: string;
  searchQuery?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface AssessmentManagementFilters {
  level?: CompetencyLevel;
  status?: string;
  searchQuery?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}