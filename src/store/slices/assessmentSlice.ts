import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Assessment, AssessmentStatus } from '../../types';
import { apiSlice } from '../api/apiSlice';

interface AssessmentState {
  currentAssessment: Assessment | null;
  loading: boolean;
  error: string | null;
}

const initialState: AssessmentState = {
  currentAssessment: null,
  loading: false,
  error: null
};

export const assessmentSlice = createSlice({
  name: 'assessment',
  initialState,
  reducers: {
    setCurrentAssessment: (state, action: PayloadAction<Assessment | null>) => {
      state.currentAssessment = action.payload;
    },
    updateAnswer: (state, action: PayloadAction<{ questionId: string; optionIndex: number }>) => {
      if (state.currentAssessment) {
        state.currentAssessment = {
          ...state.currentAssessment,
          answers: {
            ...state.currentAssessment.answers,
            [action.payload.questionId]: action.payload.optionIndex
          }
        };
      }
    },
    updateTimeRemaining: (state, action: PayloadAction<number>) => {
      if (state.currentAssessment) {
        state.currentAssessment.timeRemaining = action.payload;
      }
    },
    completeAssessment: (state, action: PayloadAction<{ status: AssessmentStatus; results?: Assessment['results'] }>) => {
      if (state.currentAssessment) {
        state.currentAssessment = {
          ...state.currentAssessment,
          endTime: new Date().toISOString(),
          status: action.payload.status,
          results: action.payload.results || state.currentAssessment.results
        };
      }
    },
    resetAssessment: (state) => {
      state.currentAssessment = null;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Create assessment reducers
      .addMatcher(
        apiSlice.endpoints.createAssessment.matchPending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        apiSlice.endpoints.createAssessment.matchFulfilled,
        (state, { payload }) => {
          state.loading = false;
          state.currentAssessment = payload;
        }
      )
      .addMatcher(
        apiSlice.endpoints.createAssessment.matchRejected,
        (state, action) => {
          state.loading = false;
          state.error = action.error.message || 'Failed to create assessment';
        }
      )
      // Get assessment reducers
      .addMatcher(
        apiSlice.endpoints.getAssessment.matchPending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        apiSlice.endpoints.getAssessment.matchFulfilled,
        (state, { payload }) => {
          state.loading = false;
          state.currentAssessment = payload;
        }
      )
      .addMatcher(
        apiSlice.endpoints.getAssessment.matchRejected,
        (state, action) => {
          state.loading = false;
          state.error = action.error.message || 'Failed to fetch assessment';
        }
      )
      // Update assessment reducers
      .addMatcher(
        apiSlice.endpoints.updateAssessment.matchPending,
        (state) => {
          state.loading = true;
        }
      )
      .addMatcher(
        apiSlice.endpoints.updateAssessment.matchFulfilled,
        (state, { payload }) => {
          state.loading = false;
          state.currentAssessment = payload;
        }
      )
      .addMatcher(
        apiSlice.endpoints.updateAssessment.matchRejected,
        (state, action) => {
          state.loading = false;
          state.error = action.error.message || 'Failed to update assessment';
        }
      );
  }
});

export const { 
  setCurrentAssessment, 
  updateAnswer, 
  updateTimeRemaining,
  completeAssessment,
  resetAssessment
} = assessmentSlice.actions;

export default assessmentSlice.reducer;