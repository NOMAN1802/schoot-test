import { useCallback } from 'react';
import { useAppSelector } from './useAppSelector';
import { useAppDispatch } from './useAppDispatch';
import { 
  setCurrentAssessment, 
  updateAnswer, 
  completeAssessment, 
  resetAssessment 
} from '../store/slices/assessmentSlice';
import { startTimer, resetTimer } from '../store/slices/timerSlice';
import { 
  useCreateAssessmentMutation, 
  useUpdateAssessmentMutation, 
  useGetAssessmentQuestionsQuery
} from '../store/api/apiSlice';
import { Assessment, AssessmentStatus, Question } from '../types';
import { calculateAssessmentResult } from '../lib/utils';

export const useAssessment = () => {
  const dispatch = useAppDispatch();
  const { currentAssessment, loading, error } = useAppSelector((state) => state.assessment);
  const auth = useAppSelector((state) => state.auth);
  
  const [createAssessment] = useCreateAssessmentMutation();
  const [updateAssessment] = useUpdateAssessmentMutation();
  
  // Get questions for current assessment from backend
  const { data: questions = [] } = useGetAssessmentQuestionsQuery(
    { id: currentAssessment?.id || '' },
    { skip: !currentAssessment?.id }
  );
  
  // Map of questions by ID for quick lookup
  const questionsById = questions.reduce<Record<string, Question>>((acc, question) => {
    acc[question.id] = question;
    return acc;
  }, {});
  
  // Start a new assessment
  const startAssessment = async (step: number) => {
    if (!auth.user) return;
    
    try {
      const result = await createAssessment({ step }).unwrap();
      
      dispatch(setCurrentAssessment(result));
      dispatch(startTimer(result.timeRemaining));
    } catch (err) {
      console.error('Failed to start assessment', err);
    }
  };
  
  // Answer a question
  const answerQuestion = (questionId: string, optionIndex: number) => {
    if (!currentAssessment) return;
    
    dispatch(updateAnswer({ questionId, optionIndex }));
  };
  
  // Submit the assessment
  const submitAssessment = useCallback(async () => {
    if (!currentAssessment || !auth.user) return;
    
    const assessmentQuestions: Question[] = [];
    currentAssessment.questions.forEach(q => {
      const question = questionsById[q.questionId];
      if (question) {
        assessmentQuestions.push(question);
      }
    });
    
    const results = calculateAssessmentResult(
      currentAssessment.answers, 
      assessmentQuestions,
      currentAssessment.currentStep
    );
    
    // Update assessment with results
    const updatedAssessment: Assessment = {
      ...currentAssessment,
      endTime: new Date().toISOString(),
      status: AssessmentStatus.COMPLETED,
      results,
      completedSteps: [...currentAssessment.completedSteps, currentAssessment.currentStep]
    };
    
    // Save to backend: map answers into array
    const answersArray = Object.entries(updatedAssessment.answers).map(([questionId, selectedOptionIndex]) => ({
      questionId,
      selectedOptionIndex,
    }));
    await updateAssessment({
      id: updatedAssessment.id,
      stepId: updatedAssessment.stepId || '',
      answers: answersArray,
    }).unwrap();
    
    // Update local state
    dispatch(completeAssessment({ 
      status: AssessmentStatus.COMPLETED,
      results
    }));
    
    // Reset timer
    dispatch(resetTimer());
    
    // Certificates are handled by backend based on results
    
    return results;
  }, [
    currentAssessment, 
    auth.user, 
    questionsById, 
    updateAssessment, 
    dispatch, 
    createCertificate
  ]);
  
  // End current assessment
  const endAssessment = () => {
    dispatch(resetAssessment());
    dispatch(resetTimer());
  };
  
  return {
    currentAssessment,
    loading,
    error,
    questions,
    startAssessment,
    answerQuestion,
    submitAssessment,
    endAssessment
  };
};