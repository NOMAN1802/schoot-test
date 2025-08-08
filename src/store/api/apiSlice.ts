import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import {
  User,
  UserRole,
  CertificationLevel,
  Question,
  Assessment,
  Certificate,
  LoginPayload,
  RegisterPayload,
  OtpVerificationPayload,
  ResetPasswordPayload,
} from '../../types';
// Local storage mocked helpers removed in favor of real backend
import { RootState } from '../index';
import { logout, setTokens } from '../slices/authSlice';

// Base URL: use vite dev proxy /api or direct VITE_API_URL
const apiBaseUrl = (import.meta as any).env?.VITE_API_URL || '/api';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: apiBaseUrl,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth: BaseQueryFn = async (args, api, extraOptions) => {
  let result: any = await rawBaseQuery(args, api, extraOptions);
  if (result?.error && (result.error.status === 401 || result.error.status === 403)) {
    const currentRefreshToken = (api.getState() as RootState).auth.refreshToken;
    if (currentRefreshToken) {
      const refreshResult: any = await rawBaseQuery(
        {
          url: '/auth/refresh-token',
          method: 'POST',
          body: { refreshToken: currentRefreshToken },
        },
        api,
        extraOptions
      );
      if (!refreshResult.error) {
        const newAccessToken = (refreshResult.data as any)?.accessToken || (refreshResult.data as any)?.token;
        const newRefreshToken = (refreshResult.data as any)?.refreshToken ?? currentRefreshToken;
        if (newAccessToken) {
          api.dispatch(setTokens({ accessToken: newAccessToken, refreshToken: newRefreshToken }));
          result = await rawBaseQuery(args, api, extraOptions);
        } else {
          api.dispatch(logout());
        }
      } else {
        api.dispatch(logout());
      }
    } else {
      api.dispatch(logout());
    }
  }
  return result;
};

// Create API slice with endpoints that simulate backend API calls
export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['User', 'Question', 'Assessment', 'Certificate'],
  endpoints: (builder) => ({
    login: builder.mutation<{ user: User; accessToken: string; refreshToken: string }, LoginPayload>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      transformResponse: (response: any) => {
        const u = response?.user || {};
        const firstName = u.firstName || '';
        const lastName = u.lastName || '';
        const name = u.name || `${firstName} ${lastName}`.trim();
        const mappedUser: User = {
          id: u._id || u.id || '',
          email: u.email || '',
          name,
          role: (u.role as any) || (u.userRole as any) || 'student',
          createdAt: u.createdAt || new Date().toISOString(),
          updatedAt: u.updatedAt || new Date().toISOString(),
        };
        return {
          user: mappedUser,
          accessToken: response?.accessToken || response?.token || '',
          refreshToken: response?.refreshToken || null,
        };
      },
      invalidatesTags: ['User'],
    }),
    
    register: builder.mutation<{ user: User; accessToken: string; refreshToken: string }, RegisterPayload>({
      query: ({ name, email, password }) => {
        const [firstName, ...rest] = (name || '').trim().split(' ');
        const lastName = rest.join(' ') || 'User';
        return {
          url: '/auth/register',
          method: 'POST',
          body: { firstName, lastName, email, password },
        };
      },
      transformResponse: (response: any) => {
        const u = response?.user || {};
        const firstName = u.firstName || '';
        const lastName = u.lastName || '';
        const name = u.name || `${firstName} ${lastName}`.trim();
        const mappedUser: User = {
          id: u._id || u.id || '',
          email: u.email || '',
          name,
          role: (u.role as any) || (u.userRole as any) || 'student',
          createdAt: u.createdAt || new Date().toISOString(),
          updatedAt: u.updatedAt || new Date().toISOString(),
        };
        return {
          user: mappedUser,
          accessToken: response?.accessToken || response?.token || '',
          refreshToken: response?.refreshToken || null,
        };
      },
      invalidatesTags: ['User'],
      // Make RTKQ throw a cleaner error body
      transformErrorResponse: (response: any) => {
        // Try to extract meaningful message
        const data = response?.data ?? response;
        if (typeof data === 'string') return { message: data } as any;
        if (data?.message) return data;
        if (Array.isArray(data?.errors) && data.errors.length) {
          return { message: data.errors[0]?.msg || data.errors[0]?.message } as any;
        }
        return data;
      },
    }),
    
    sendOtp: builder.mutation<{ success: boolean; userId?: string }, { email: string }>({
      query: (body) => ({ url: '/auth/forgot-password', method: 'POST', body }),
      transformResponse: (response: any) => ({ success: true, userId: response?.userId || response?.data?.userId }),
    }),
    
    verifyOtp: builder.mutation<{ success: boolean }, OtpVerificationPayload>({
      query: (body) => ({ url: '/auth/verify-email', method: 'POST', body }),
    }),
    
    resetPassword: builder.mutation<{ success: boolean }, ResetPasswordPayload>({
      query: (body) => ({ url: '/auth/reset-password', method: 'POST', body }),
    }),
    
    getUsers: builder.query<User[], void>({
      query: () => ({ url: '/users', method: 'GET' }),
      providesTags: ['User'],
    }),
    
    getQuestions: builder.query<Question[], void>({
      query: () => ({ url: '/questions', method: 'GET' }),
      providesTags: ['Question'],
    }),
    
    getQuestionsByLevels: builder.query<Question[], { levels: string[] }>({
      query: ({ levels }) => ({ url: `/questions/by-level?level=${levels.join(',')}`, method: 'GET' }),
      providesTags: ['Question'],
    }),

    getAssessmentQuestions: builder.query<Question[], { id: string }>({
      query: ({ id }) => ({ url: `/assessments/${id}/questions`, method: 'GET' }),
      transformResponse: (response: any): Question[] => {
        const items = Array.isArray(response?.questions) ? response.questions : response;
        return (items || []).map((q: any, index: number) => ({
          id: q._id || q.id || String(index),
          text: q.text || q.question || '',
          options: Array.isArray(q.options)
            ? q.options.map((o: any) => (typeof o === 'string' ? o : o?.text ?? ''))
            : [],
          correctOption: typeof q.correctOption === 'number'
            ? q.correctOption
            : (Array.isArray(q.options) ? q.options.findIndex((o: any) => o?.isCorrect) : -1),
          competency: q.competency || q.topic || 'General',
          level: (q.level as any) || 'a1',
        }));
      },
      providesTags: ['Question'],
    }),
    
    createAssessment: builder.mutation<Assessment, { step: number }>({
      query: (body) => ({ url: '/assessments/start', method: 'POST', body }),
      transformResponse: (response: any): Assessment => {
        const a = response?.assessment || response;
        return {
          id: a?._id || a?.id || '',
          userId: a?.userId || (a?.user?._id ?? ''),
          startTime: a?.startTime || new Date().toISOString(),
          endTime: a?.endTime ?? null,
          currentStep: a?.currentStep || a?.stepNumber || 1,
          completedSteps: Array.isArray(a?.completedSteps) ? a.completedSteps : [],
          timeRemaining: a?.timeRemaining || 60 * 44,
          questions: Array.isArray(a?.questions)
            ? a.questions.map((q: any) => ({ id: q?.id || q?._id || '', questionId: q?.questionId || q?.id || q?._id || '' }))
            : [],
          stepId: a?.stepId || a?.currentStepId,
          answers: a?.answers || {},
          status: (a?.status as any) || 'in_progress',
          results: a?.results || null,
        };
      },
      invalidatesTags: ['Assessment'],
    }),
    
    getAssessment: builder.query<Assessment, { id: string }>({
      query: ({ id }) => ({ url: `/assessments/${id}`, method: 'GET' }),
      transformResponse: (a: any): Assessment => ({
        id: a?._id || a?.id || '',
        userId: a?.userId || (a?.user?._id ?? ''),
        startTime: a?.startTime || new Date().toISOString(),
        endTime: a?.endTime ?? null,
        currentStep: a?.currentStep || a?.stepNumber || 1,
        completedSteps: Array.isArray(a?.completedSteps) ? a.completedSteps : [],
        timeRemaining: a?.timeRemaining || 60 * 44,
        questions: Array.isArray(a?.questions)
          ? a.questions.map((q: any) => ({ id: q?.id || q?._id || '', questionId: q?.questionId || q?.id || q?._id || '' }))
          : [],
        stepId: a?.stepId || a?.currentStepId,
        answers: a?.answers || {},
        status: (a?.status as any) || 'in_progress',
        results: a?.results || null,
      }),
      providesTags: (result, error, arg) => result ? [{ type: 'Assessment' as const, id: arg.id }] : ['Assessment'],
    }),
    
    getUserAssessments: builder.query<Assessment[], void>({
      query: () => ({ url: '/assessments/history', method: 'GET' }),
      transformResponse: (items: any[]): Assessment[] =>
        (items || []).map((a: any) => ({
          id: a?._id || a?.id || '',
          userId: a?.userId || (a?.user?._id ?? ''),
          startTime: a?.startTime || new Date().toISOString(),
          endTime: a?.endTime ?? null,
          currentStep: a?.currentStep || a?.stepNumber || 1,
          completedSteps: Array.isArray(a?.completedSteps) ? a.completedSteps : [],
          timeRemaining: a?.timeRemaining || 60 * 44,
          questions: Array.isArray(a?.questions)
            ? a.questions.map((q: any) => ({ id: q?.id || q?._id || '', questionId: q?.questionId || q?.id || q?._id || '' }))
            : [],
          stepId: a?.stepId || a?.currentStepId,
          answers: a?.answers || {},
          status: (a?.status as any) || 'in_progress',
          results: a?.results || null,
        })),
      providesTags: ['Assessment'],
    }),
    
    updateAssessment: builder.mutation<Assessment, { id: string; stepId: string; answers: Array<{questionId: string; selectedOptionIndex: number}> }>({
      query: ({ id, ...body }) => ({ url: `/assessments/${id}/submit`, method: 'POST', body }),
      transformResponse: (a: any): Assessment => ({
        id: a?._id || a?.id || '',
        userId: a?.userId || (a?.user?._id ?? ''),
        startTime: a?.startTime || new Date().toISOString(),
        endTime: a?.endTime ?? null,
        currentStep: a?.currentStep || a?.stepNumber || 1,
        completedSteps: Array.isArray(a?.completedSteps) ? a.completedSteps : [],
        timeRemaining: a?.timeRemaining || 60 * 44,
        questions: Array.isArray(a?.questions)
          ? a.questions.map((q: any) => ({ id: q?.id || q?._id || '', questionId: q?.questionId || q?.id || q?._id || '' }))
          : [],
        stepId: a?.stepId || a?.currentStepId,
        answers: a?.answers || {},
        status: (a?.status as any) || 'in_progress',
        results: a?.results || null,
      }),
      invalidatesTags: (result, error, arg) => result ? [{ type: 'Assessment' as const, id: arg.id }] : ['Assessment'],
    }),
    
    getAllAssessments: builder.query<Assessment[], void>({
      query: () => ({ url: '/assessments', method: 'GET' }),
      providesTags: ['Assessment'],
    }),
    
    createCertificate: builder.mutation<Certificate, { certificateNumber: string }>({
      query: (body) => ({ url: '/certificates/verify', method: 'POST', body }),
      invalidatesTags: ['Certificate'],
    }),
    
    getUserCertificates: builder.query<Certificate[], void>({
      query: () => ({ url: '/certificates', method: 'GET' }),
      providesTags: ['Certificate'],
    }),
    
    getAllCertificates: builder.query<Certificate[], void>({
      query: () => ({ url: '/certificates', method: 'GET' }),
      providesTags: ['Certificate'],
    }),
  }),
});

// Export hooks for usage in components
export const {
  useLoginMutation,
  useRegisterMutation,
  useSendOtpMutation,
  useVerifyOtpMutation,
  useResetPasswordMutation,
  useGetUsersQuery,
  useGetQuestionsQuery,
  useGetQuestionsByLevelsQuery,
  useCreateAssessmentMutation,
  useGetAssessmentQuery,
  useGetUserAssessmentsQuery,
  useUpdateAssessmentMutation,
  useGetAllAssessmentsQuery,
  useCreateCertificateMutation,
  useGetUserCertificatesQuery,
  useGetAllCertificatesQuery,
  useGetAssessmentQuestionsQuery,
} = apiSlice;