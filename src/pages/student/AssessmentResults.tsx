import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useGetAssessmentQuery, useGetAssessmentQuestionsQuery } from '../../store/api/apiSlice';
import { formatDate, getCertificationLevelColor } from '../../lib/utils';
import MainLayout from '../../components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, XCircle, Clock, AlertTriangle, Award } from 'lucide-react';

export default function AssessmentResultsPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  
  // Get assessment data
  const { data: assessment, isLoading } = useGetAssessmentQuery(
    { id: id || '' },
    { skip: !id }
  );
  
  // Get questions from backend for this assessment
  const { data: questions = [] } = useGetAssessmentQuestionsQuery(
    { id: assessment?.id || '' },
    { skip: !assessment?.id }
  );
  
  // Map questions by ID for quick lookup
  const questionsById = questions.reduce<Record<string, typeof questions[0]>>(
    (acc, question) => {
      acc[question.id] = question;
      return acc;
    },
    {}
  );
  
  // Check if this is the user's own assessment
  const isUserAssessment = user && assessment?.userId === user.id;
  
  // Check if user can proceed to next step
  const canProceedToNextStep = assessment?.results?.canProceedToNextStep;
  const nextStep = assessment ? assessment.currentStep + 1 : 1;
  
  useEffect(() => {
    // Scroll to top on mount
    window.scrollTo(0, 0);
  }, []);
  
  if (isLoading || !assessment) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-16 flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-lg">Loading assessment results...</p>
        </div>
      </MainLayout>
    );
  }
  
  if (!isUserAssessment) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-16">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <AlertTriangle className="h-16 w-16 mx-auto text-yellow-500 mb-4" />
                <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
                <p className="text-gray-600 mb-6">
                  You don't have permission to view these assessment results.
                </p>
                <Link to="/assessments">
                  <Button>View My Assessments</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }
  
  const { results } = assessment;
  if (!results) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-16">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <AlertTriangle className="h-16 w-16 mx-auto text-yellow-500 mb-4" />
                <h2 className="text-2xl font-bold mb-2">Results Not Available</h2>
                <p className="text-gray-600 mb-6">
                  The results for this assessment are not available.
                </p>
                <Link to="/assessments">
                  <Button>View My Assessments</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }
  
  // Count correct and incorrect answers
  const correctAnswers = questions.reduce((count, question) => {
    const userAnswer = assessment.answers[question.id];
    return userAnswer === question.correctOption ? count + 1 : count;
  }, 0);
  
  // Calculate unanswered questions
  const answeredQuestions = Object.keys(assessment.answers).length;
  const unansweredQuestions = questions.length - answeredQuestions;
  
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link to="/assessments" className="text-blue-600 hover:underline flex items-center">
            ← Back to Assessments
          </Link>
        </div>
        
        <h1 className="text-3xl font-bold mb-2">Assessment Results</h1>
        <p className="text-gray-600 mb-8">
          Completed on {formatDate(assessment.endTime || assessment.startTime)}
        </p>
        
        {/* Results Summary */}
        <Card className="mb-8">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between">
              <span>Step {assessment.currentStep} Assessment Results</span>
              <Badge className={getCertificationLevelColor(results.level)}>
                {results.level.toUpperCase()} Level Achieved
              </Badge>
            </CardTitle>
            <CardDescription>
              {assessment.currentStep === 1
                ? 'Basic Assessment (A1 & A2 Levels)'
                : assessment.currentStep === 2
                ? 'Intermediate Assessment (B1 & B2 Levels)'
                : 'Advanced Assessment (C1 & C2 Levels)'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Score</p>
                <p className="text-2xl font-bold">{results.score.toFixed(1)}%</p>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Correct Answers</p>
                <p className="text-2xl font-bold text-green-600">
                  {results.correctAnswers} / {results.totalQuestions}
                </p>
              </div>
              
              <div className="bg-red-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Incorrect Answers</p>
                <p className="text-2xl font-bold text-red-600">
                  {results.totalQuestions - results.correctAnswers - unansweredQuestions}
                </p>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Unanswered</p>
                <p className="text-2xl font-bold text-gray-600">{unansweredQuestions}</p>
              </div>
            </div>
            
            <Separator className="mb-6" />
            
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Achievement</h3>
              <div className="flex items-center space-x-4 bg-gray-50 p-4 rounded-lg">
                <div className="bg-blue-100 p-3 rounded-full">
                  <Award className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">
                    You have achieved {results.level.toUpperCase()} level certification!
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {results.level === 'a1'
                      ? 'Basic digital skills certified.'
                      : results.level === 'a2'
                      ? 'Basic digital competency certified.'
                      : results.level === 'b1'
                      ? 'Intermediate digital skills certified.'
                      : results.level === 'b2'
                      ? 'Strong intermediate digital competency certified.'
                      : results.level === 'c1'
                      ? 'Advanced digital skills certified.'
                      : 'Expert digital competency certified.'}
                  </p>
                </div>
              </div>
              
              {assessment.currentStep < 3 && (
                <div className={`flex items-center space-x-4 p-4 rounded-lg ${
                  canProceedToNextStep ? 'bg-green-50' : 'bg-yellow-50'
                }`}>
                  <div className={`p-3 rounded-full ${
                    canProceedToNextStep ? 'bg-green-100' : 'bg-yellow-100'
                  }`}>
                    {canProceedToNextStep ? (
                      <CheckCircle className="h-6 w-6 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-6 w-6 text-yellow-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">
                      {canProceedToNextStep
                        ? `You qualify to proceed to Step ${nextStep}!`
                        : `You need at least 75% to proceed to Step ${nextStep}.`}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {canProceedToNextStep
                        ? `You can now take the Step ${nextStep} assessment to earn a higher certification.`
                        : 'Continue practicing to improve your skills and try again in the future.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
          <CardFooter>
            <div className="flex flex-col sm:flex-row gap-4 w-full">
              <Link to="/certificates" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full">
                  View My Certificates
                </Button>
              </Link>
              
              {canProceedToNextStep && nextStep <= 3 && (
                <Link to={`/assessment/${nextStep}`} className="w-full sm:w-auto">
                  <Button className="w-full">
                    Start Step {nextStep} Assessment
                  </Button>
                </Link>
              )}
            </div>
          </CardFooter>
        </Card>
        
        {/* Detailed Answers */}
        <h2 className="text-2xl font-bold mb-4">Detailed Review</h2>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-8">
              {questions.map((question, index) => {
                const userAnswer = assessment.answers[question.id];
                const isCorrect = userAnswer === question.correctOption;
                const isUnanswered = userAnswer === undefined;
                
                return (
                  <div key={question.id} className="border-b pb-6 last:border-b-0 last:pb-0">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-medium text-lg">
                        Question {index + 1}: {question.text}
                      </h3>
                      {isUnanswered ? (
                        <Badge variant="outline" className="bg-gray-100 text-gray-800">
                          Unanswered
                        </Badge>
                      ) : isCorrect ? (
                        <Badge variant="outline" className="bg-green-100 text-green-800">
                          Correct
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-red-100 text-red-800">
                          Incorrect
                        </Badge>
                      )}
                    </div>
                    <div className="space-y-2">
                      {question.options.map((option, optionIndex) => (
                        <div
                          key={optionIndex}
                          className={`p-3 rounded-md flex items-center ${
                            optionIndex === question.correctOption
                              ? 'bg-green-50 border border-green-200'
                              : optionIndex === userAnswer
                              ? 'bg-red-50 border border-red-200'
                              : 'bg-gray-50 border border-gray-200'
                          }`}
                        >
                          {optionIndex === question.correctOption ? (
                            <CheckCircle className="h-5 w-5 text-green-600 mr-3 flex-shrink-0" />
                          ) : optionIndex === userAnswer ? (
                            <XCircle className="h-5 w-5 text-red-600 mr-3 flex-shrink-0" />
                          ) : (
                            <div className="w-5 h-5 mr-3" />
                          )}
                          <span
                            className={`${
                              optionIndex === question.correctOption
                                ? 'font-medium'
                                : ''
                            }`}
                          >
                            {option}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}