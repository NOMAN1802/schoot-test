import { useEffect } from 'react';
import { useAppSelector } from './useAppSelector';
import { useAppDispatch } from './useAppDispatch';
import { 
  startTimer, 
  pauseTimer, 
  resumeTimer, 
  decrementTimer, 
  resetTimer 
} from '../store/slices/timerSlice';
import { completeAssessment, updateTimeRemaining } from '../store/slices/assessmentSlice';
import { useUpdateAssessmentMutation } from '../store/api/apiSlice';
import { AssessmentStatus } from '../types';

export const useTimer = () => {
  const dispatch = useAppDispatch();
  const { timeRemaining, isActive } = useAppSelector((state) => state.timer);
  const { currentAssessment } = useAppSelector((state) => state.assessment);
  const [updateAssessment] = useUpdateAssessmentMutation();

  // Timer countdown effect
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isActive && timeRemaining > 0) {
      interval = setInterval(() => {
        dispatch(decrementTimer());
        if (currentAssessment) {
          dispatch(updateTimeRemaining(timeRemaining - 1));
        }
      }, 1000);
    } else if (isActive && timeRemaining === 0 && currentAssessment) {
      // Time's up - auto submit
      const expiredAssessment = {
        ...currentAssessment,
        status: AssessmentStatus.EXPIRED,
        endTime: new Date().toISOString(),
        timeRemaining: 0
      };
      
      dispatch(completeAssessment({ 
        status: AssessmentStatus.EXPIRED 
      }));
      
      updateAssessment(expiredAssessment);
    }

    return () => clearInterval(interval);
  }, [isActive, timeRemaining, dispatch, currentAssessment, updateAssessment]);

  const handleStartTimer = (duration: number) => {
    dispatch(startTimer(duration));
  };

  const handlePauseTimer = () => {
    dispatch(pauseTimer());
  };

  const handleResumeTimer = () => {
    dispatch(resumeTimer());
  };

  const handleResetTimer = () => {
    dispatch(resetTimer());
  };

  return {
    timeRemaining,
    isActive,
    startTimer: handleStartTimer,
    pauseTimer: handlePauseTimer,
    resumeTimer: handleResumeTimer,
    resetTimer: handleResetTimer,
  };
};