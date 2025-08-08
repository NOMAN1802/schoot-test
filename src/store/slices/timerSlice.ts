import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TimerState } from '../../types';

const initialState: TimerState = {
  timeRemaining: 0,
  isActive: false
};

export const timerSlice = createSlice({
  name: 'timer',
  initialState,
  reducers: {
    startTimer: (state, action: PayloadAction<number>) => {
      state.timeRemaining = action.payload;
      state.isActive = true;
    },
    pauseTimer: (state) => {
      state.isActive = false;
    },
    resumeTimer: (state) => {
      state.isActive = true;
    },
    decrementTimer: (state) => {
      if (state.timeRemaining > 0) {
        state.timeRemaining -= 1;
      } else {
        state.isActive = false;
      }
    },
    resetTimer: (state) => {
      state.timeRemaining = 0;
      state.isActive = false;
    }
  }
});

export const {
  startTimer,
  pauseTimer,
  resumeTimer,
  decrementTimer,
  resetTimer
} = timerSlice.actions;

export default timerSlice.reducer;