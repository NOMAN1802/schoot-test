import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, User } from '../../types';
import { apiSlice } from '../api/apiSlice';

const initialState: AuthState = {
  user: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
  loading: false,
  error: null
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.error = null;
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    setTokens: (state, action: PayloadAction<{ accessToken: string; refreshToken?: string | null }>) => {
      state.token = action.payload.accessToken;
      if (action.payload.refreshToken !== undefined) {
        state.refreshToken = action.payload.refreshToken;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Login reducers
      .addMatcher(
        apiSlice.endpoints.login.matchPending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        apiSlice.endpoints.login.matchFulfilled,
        (state, { payload }) => {
          state.loading = false;
          state.isAuthenticated = true;
          state.user = payload.user;
          state.token = (payload as any).accessToken || (payload as any).token || null;
          state.refreshToken = (payload as any).refreshToken || null;
        }
      )
      .addMatcher(
        apiSlice.endpoints.login.matchRejected,
        (state, action) => {
          state.loading = false;
          state.error = action.error.message || 'Login failed';
        }
      )
      // Register reducers
      .addMatcher(
        apiSlice.endpoints.register.matchPending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        apiSlice.endpoints.register.matchFulfilled,
        (state, { payload }) => {
          state.loading = false;
          state.isAuthenticated = true;
          state.user = payload.user;
          state.token = (payload as any).accessToken || (payload as any).token || null;
          state.refreshToken = (payload as any).refreshToken || null;
        }
      )
      .addMatcher(
        apiSlice.endpoints.register.matchRejected,
        (state, action) => {
          state.loading = false;
          state.error = action.error.message || 'Registration failed';
        }
      );
  }
});

export const { logout, setUser, setTokens } = authSlice.actions;

export default authSlice.reducer;