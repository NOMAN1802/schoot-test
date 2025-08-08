import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAssessment } from '../../hooks/useAssessment';
import { useTimer } from '../../hooks/useTimer';
import { useAuth } from '../../hooks/useAuth';
import { useGetAssessmentQuestionsQuery } from '../../store/api/apiSlice';
import { formatTimeRemaining } from '../../lib/utils';
import MainLayout from '../../components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Clock, AlertTriangle } from 'lucide-react';

export default function AssessmentStepPage() {
  const { step } = useParams<{ step: string }>();
  const currentStep = Number(step);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { currentAssessment, loading, startAssessment, answerQuestion, submitAssessment } = useAssessment();
  const { timeRemaining, isActive, startTimer } = useTimer();
  
  // Local state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Get questions for this assessment from backend
  const { data: questionsData = [] } = useGetAssessmentQuestionsQuery({ id: currentAssessment?.id || '' }, { skip: !currentAssessment?.id });
  
  // Filter questions for current assessment
  const questions = questionsData;
  
  const currentQuestion = questions[currentQuestionIndex] || null;
  
  // Start assessment if not already started
  useEffect(() => {
    if (!user) return;
    
    // If no assessment is in progress for this step, start a new one
    if (!currentAssessment && !loading) {
      startAssessment(currentStep);
    } 
    // If assessment exists but is for a different step, navigate to dashboard
    else if (currentAssessment && currentAssessment.currentStep !== currentStep) {
      navigate('/dashboard');
    }
    // Start timer when assessment is loaded
    else if (currentAssessment && !isActive) {
      startTimer(currentAssessment.timeRemaining);
    }
  }, [currentAssessment, loading, currentStep, startAssessment, user, navigate, isActive, startTimer]);
  
  // Auto-submit when timer runs out
  useEffect(() => {
    if (timeRemaining === 0 && currentAssessment) {
      handleSubmit();
    }
  }, [timeRemaining, currentAssessment]);
  
  // Handle question navigation
  const goToNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };
  
  const goToPrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };
  
  // Handle answer selection
  const handleAnswerSelect = (optionIndex: number) => {
    if (!currentAssessment || !currentQuestion) return;
    
    const questionId = currentQuestion.id;
    answerQuestion(questionId, optionIndex);
  };
  
  // Handle assessment submission
  const handleSubmit = async () => {
    if (!currentAssessment) return;
    
    setSubmitting(true);
    try {
      const results = await submitAssessment();
      
      if (results) {
        navigate(`/assessment/results/${currentAssessment.id}`);
      }
    } catch (error) {
      console.error('Error submitting assessment:', error);
    } finally {
      setSubmitting(false);
      setShowSubmitDialog(false);
    }
  };
  
  // Loading state
  if (loading || !currentAssessment || !currentQuestion) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-16 flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-lg">Loading assessment...</p>
        </div>
      </MainLayout>
    );
  }
  
  // Calculate progress
  const answeredCount = Object.keys(currentAssessment.answers).length;
  const totalQuestions = questions.length;
  const progressPercent = (answeredCount / totalQuestions) * 100;
  
  // Check if current question is answered
  const currentAnswer = currentQuestion ? currentAssessment.answers[currentQuestion.id] : undefined;
  
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">
              Step {currentStep} Assessment
              <Badge className="ml-2">
                {currentStep === 1 ? 'A1 & A2 Levels' : 
                 currentStep === 2 ? 'B1 & B2 Levels' : 'C1 & C2 Levels'}
              </Badge>
            </h1>
            <p className="text-gray-600 mt-1">
              Question {currentQuestionIndex + 1} of {totalQuestions}
            </p>
          </div>
          
          <div className="flex items-center space-x-4 mt-2 md:mt-0">
            <div className="flex items-center text-yellow-600">
              <Clock className="h-5 w-5 mr-1" />
              <span className="font-medium">{formatTimeRemaining(timeRemaining)}</span>
            </div>
            
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowExitDialog(true)}
            >
              Exit Assessment
            </Button>
          </div>
        </div>
        
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-500 mb-2">
            <span>{answeredCount} of {totalQuestions} answered</span>
            <span>{progressPercent.toFixed(0)}% complete</span>
          </div>
          <Progress value={progressPercent} />
        </div>
        
        {/* Time warning */}
        {timeRemaining < 300 && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Time is running out!</AlertTitle>
            <AlertDescription>
              You have less than 5 minutes remaining. Please complete your assessment quickly.
            </AlertDescription>
          </Alert>
        )}
        
        {/* Question card */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex justify-between items-start">
              <CardTitle className="text-xl">
                {currentQuestion.text}
              </CardTitle>
              <Badge variant="outline">{currentQuestion.competency}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <RadioGroup 
              value={currentAnswer !== undefined ? currentAnswer.toString() : undefined}
              onValueChange={(value) => handleAnswerSelect(Number(value))}
              className="space-y-4"
            >
              {currentQuestion.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-3 border p-4 rounded-md hover:bg-gray-50">
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button 
              onClick={goToPrevQuestion} 
              disabled={currentQuestionIndex === 0}
              variant="outline"
            >
              Previous
            </Button>
            
            {currentQuestionIndex < questions.length - 1 ? (
              <Button onClick={goToNextQuestion}>
                Next
              </Button>
            ) : (
              <Button 
                onClick={() => setShowSubmitDialog(true)} 
                variant="default"
              >
                Submit Assessment
              </Button>
            )}
          </CardFooter>
        </Card>
        
        {/* Question navigation */}
        <div className="border rounded-md p-4">
          <h3 className="font-medium mb-4">Question Navigator</h3>
          <div className="grid grid-cols-8 md:grid-cols-12 lg:grid-cols-22 gap-2">
            {questions.map((_, index) => {
              const isAnswered = currentAssessment.answers[questions[index]?.id] !== undefined;
              const isCurrent = index === currentQuestionIndex;
              
              return (
                <Button
                  key={index}
                  size="sm"
                  variant={isCurrent ? "default" : isAnswered ? "secondary" : "outline"}
                  onClick={() => setCurrentQuestionIndex(index)}
                  className={`w-8 h-8 p-0 ${isAnswered ? "bg-opacity-50" : ""}`}
                >
                  {index + 1}
                </Button>
              );
            })}
          </div>
        </div>
        
        {/* Exit confirmation dialog */}
        <Dialog open={showExitDialog} onOpenChange={setShowExitDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-500" />
                Exit Assessment?
              </DialogTitle>
            </DialogHeader>
            <p className="py-4">
              Are you sure you want to exit this assessment? Your progress will be saved, but the timer will continue running.
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowExitDialog(false)}>
                Cancel
              </Button>
              <Button variant="default" onClick={() => navigate('/assessments')}>
                Exit Assessment
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        
        {/* Submit confirmation dialog */}
        <Dialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Submit Assessment</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="mb-4">
                You are about to submit your assessment. 
                {answeredCount < totalQuestions && (
                  <span className="font-medium text-yellow-600">
                    {" "}You have {totalQuestions - answeredCount} unanswered questions.
                  </span>
                )}
              </p>
              <div className="bg-gray-50 p-4 rounded-md">
                <p className="font-medium">Assessment Summary:</p>
                <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                  <li>Step: {currentStep}</li>
                  <li>Questions answered: {answeredCount} of {totalQuestions}</li>
                  <li>Time remaining: {formatTimeRemaining(timeRemaining)}</li>
                </ul>
              </div>
              <p className="mt-4">
                Are you sure you want to submit your assessment?
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowSubmitDialog(false)} disabled={submitting}>
                Review Answers
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Assessment"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}