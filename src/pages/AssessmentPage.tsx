import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { QuestionCard } from "@/components/assessment/QuestionCard";
import { ProgressBar } from "@/components/assessment/ProgressBar";
import { useSecureExam } from "@/hooks/useSecureExam";
import { useTimer } from "@/hooks/useTimer";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Question, Answer } from "@/types/assessment.types";

// Mock assessment data - in a real app, this would come from API
const MOCK_ASSESSMENT = {
  id: "1",
  title: "JavaScript Fundamentals",
  description: "Test your knowledge of JavaScript basics.",
  timeLimit: 45, // minutes
  passingScore: 70,
  totalScore: 100,
  questions: [
    {
      id: "q1",
      text: "What is the output of console.log(typeof null) in JavaScript?",
      type: "single_choice" as const,
      options: [
        { id: "q1_a", text: "null", isCorrect: false },
        { id: "q1_b", text: "undefined", isCorrect: false },
        { id: "q1_c", text: "object", isCorrect: true },
        { id: "q1_d", text: "string", isCorrect: false },
      ],
      competency: "JavaScript Basics",
      level: "beginner" as const,
      points: 10,
    },
    {
      id: "q2",
      text: "Which of the following are primitive data types in JavaScript? (Select all that apply)",
      type: "multiple_choice" as const,
      options: [
        { id: "q2_a", text: "String", isCorrect: true },
        { id: "q2_b", text: "Array", isCorrect: false },
        { id: "q2_c", text: "Number", isCorrect: true },
        { id: "q2_d", text: "Boolean", isCorrect: true },
        { id: "q2_e", text: "Object", isCorrect: false },
        { id: "q2_f", text: "Undefined", isCorrect: true },
      ],
      competency: "JavaScript Basics",
      level: "beginner" as const,
      points: 15,
    },
    {
      id: "q3",
      text: "What is the difference between '==' and '===' operators in JavaScript?",
      type: "text_input" as const,
      options: [],
      competency: "JavaScript Operators",
      level: "beginner" as const,
      points: 20,
    },
    {
      id: "q4",
      text: "Which method would you use to add an element to the end of an array in JavaScript?",
      type: "single_choice" as const,
      options: [
        { id: "q4_a", text: "push()", isCorrect: true },
        { id: "q4_b", text: "unshift()", isCorrect: false },
        { id: "q4_c", text: "append()", isCorrect: false },
        { id: "q4_d", text: "concat()", isCorrect: false },
      ],
      competency: "JavaScript Arrays",
      level: "beginner" as const,
      points: 10,
    },
    {
      id: "q5",
      text: "How would you declare a variable in JavaScript that cannot be reassigned?",
      type: "single_choice" as const,
      options: [
        { id: "q5_a", text: "var x = 5;", isCorrect: false },
        { id: "q5_b", text: "let x = 5;", isCorrect: false },
        { id: "q5_c", text: "const x = 5;", isCorrect: true },
        { id: "q5_d", text: "static x = 5;", isCorrect: false },
      ],
      competency: "JavaScript Variables",
      level: "beginner" as const,
      points: 10,
    },
  ],
  level: "beginner" as const,
  status: "available" as const,
};

export default function AssessmentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState(MOCK_ASSESSMENT);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [showExitConfirmation, setShowExitConfirmation] = useState(false);
  const [showSubmitConfirmation, setShowSubmitConfirmation] = useState(false);
  
  // In a real app, we would fetch the assessment data from the API
  useEffect(() => {
    // Mock API call - would be replaced with actual API call
    setAssessment(MOCK_ASSESSMENT);
  }, [id]);

  // Set up secure exam environment
  const { violations, exitSecureMode } = useSecureExam({
    preventTabSwitch: true,
    preventCopyPaste: true,
    preventContextMenu: true,
    onViolation: (type) => {
      toast.warning("Security violation detected", {
        description: `Please avoid ${type.split(" ")[0]}. This incident has been recorded.`,
      });
    },
  });

  // Set up timer
  const { timeRemaining, formatTime } = useTimer({
    initialTime: assessment.timeLimit * 60, // convert minutes to seconds
    onTimeout: () => {
      toast.warning("Time's up!", {
        description: "Your assessment has been automatically submitted.",
      });
      handleSubmitAssessment();
    },
    autoStart: true,
    persistKey: `assessment_timer_${id}`,
  });

  useEffect(() => {
    // Clean up when component unmounts
    return () => {
      exitSecureMode();
    };
  }, [exitSecureMode]);

  const handleAnswerChange = (answer: Answer) => {
    const existingAnswerIndex = answers.findIndex(
      (a) => a.questionId === answer.questionId
    );

    if (existingAnswerIndex > -1) {
      const updatedAnswers = [...answers];
      updatedAnswers[existingAnswerIndex] = answer;
      setAnswers(updatedAnswers);
    } else {
      setAnswers([...answers, answer]);
    }
  };

  const getCurrentAnswer = (): Answer | undefined => {
    const currentQuestion = assessment.questions[currentQuestionIndex];
    return answers.find((a) => a.questionId === currentQuestion.id);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < assessment.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setShowSubmitConfirmation(true);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleExitAssessment = () => {
    setShowExitConfirmation(true);
  };

  const confirmExit = () => {
    exitSecureMode();
    navigate("/dashboard");
  };

  const handleSubmitAssessment = () => {
    // In a real app, we would submit the answers to the API
    exitSecureMode();
    
    // Mock submission - calculate score
    let score = 0;
    const totalPoints = assessment.questions.reduce((total, q) => total + q.points, 0);
    
    // Very simple scoring logic for demo
    assessment.questions.forEach((question) => {
      const answer = answers.find((a) => a.questionId === question.id);
      if (answer) {
        if (question.type === "single_choice" && answer.selectedOptions) {
          const selectedOption = question.options.find(
            (o) => o.id === answer.selectedOptions![0]
          );
          if (selectedOption?.isCorrect) {
            score += question.points;
          }
        } else if (question.type === "multiple_choice" && answer.selectedOptions) {
          const correctOptions = question.options
            .filter((o) => o.isCorrect)
            .map((o) => o.id);
          const incorrectSelections = answer.selectedOptions.filter(
            (id) => !correctOptions.includes(id)
          );
          const correctSelections = answer.selectedOptions.filter((id) =>
            correctOptions.includes(id)
          );
          if (
            correctSelections.length === correctOptions.length &&
            incorrectSelections.length === 0
          ) {
            score += question.points;
          } else {
            // Partial credit for partially correct answers
            const partialScore =
              (correctSelections.length / correctOptions.length) *
              question.points *
              0.7; // 70% of points for partial answers
            score += Math.round(partialScore);
          }
        }
        // For text inputs, we'd need more complex logic for scoring
      }
    });
    
    // Calculate percentage score
    const percentageScore = Math.round((score / totalPoints) * 100);
    const passed = percentageScore >= assessment.passingScore;
    
    // Save result to session storage for the results page
    sessionStorage.setItem("assessmentResult", JSON.stringify({
      assessmentId: assessment.id,
      title: assessment.title,
      score: percentageScore,
      passingScore: assessment.passingScore,
      status: passed ? "passed" : "failed",
      timeSpent: (assessment.timeLimit * 60) - timeRemaining,
    }));
    
    navigate("/assessment/results");
  };

  if (!assessment) {
    return <div>Loading assessment...</div>;
  }

  const currentQuestion = assessment.questions[currentQuestionIndex];

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <div className="flex flex-col space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{assessment.title}</h1>
          <p className="text-muted-foreground mb-6">{assessment.description}</p>
          
          <ProgressBar
            currentQuestion={currentQuestionIndex + 1}
            totalQuestions={assessment.questions.length}
            timeRemaining={timeRemaining}
            totalTime={assessment.timeLimit}
          />
        </div>

        {currentQuestion && (
          <QuestionCard
            question={currentQuestion}
            currentAnswer={getCurrentAnswer()}
            onAnswerChange={handleAnswerChange}
            onNext={handleNextQuestion}
            onPrevious={handlePreviousQuestion}
            isFirst={currentQuestionIndex === 0}
            isLast={currentQuestionIndex === assessment.questions.length - 1}
          />
        )}

        <div className="flex justify-between">
          <Button variant="outline" onClick={handleExitAssessment}>
            Save & Exit
          </Button>
          
          <div className="flex items-center space-x-2">
            <div className="text-sm text-muted-foreground">
              Time Remaining: {formatTime()}
            </div>
          </div>
        </div>

        {violations.length > 0 && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mt-4">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  Warning: Security violations detected ({violations.length})
                </p>
                <p className="text-xs text-yellow-500 mt-1">
                  Excessive violations may affect your assessment result.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Exit Confirmation Dialog */}
      <AlertDialog open={showExitConfirmation} onOpenChange={setShowExitConfirmation}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Exit Assessment?</AlertDialogTitle>
            <AlertDialogDescription>
              Your progress will be saved, but the timer will continue running.
              You can return to complete the assessment before the time expires.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmExit}>
              Exit Assessment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Submit Confirmation Dialog */}
      <AlertDialog open={showSubmitConfirmation} onOpenChange={setShowSubmitConfirmation}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit Assessment?</AlertDialogTitle>
            <AlertDialogDescription>
              You've answered {answers.length} out of {assessment.questions.length} questions.
              Once submitted, you cannot return to this assessment.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Review Answers</AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmitAssessment}>
              Submit Assessment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}