import { Progress } from "@/components/ui/progress";

interface ProgressBarProps {
  currentQuestion: number;
  totalQuestions: number;
  timeRemaining?: number;
  totalTime?: number;
}

export function ProgressBar({
  currentQuestion,
  totalQuestions,
  timeRemaining,
  totalTime,
}: ProgressBarProps) {
  const progressPercent = ((currentQuestion) / totalQuestions) * 100;
  
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getTimeProgressPercent = () => {
    if (!timeRemaining || !totalTime) return 0;
    return (timeRemaining / (totalTime * 60)) * 100;
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between text-sm">
        <div>
          Question {currentQuestion} of {totalQuestions}
        </div>
        {timeRemaining !== undefined && totalTime !== undefined && (
          <div className="text-muted-foreground">
            Time Remaining: {formatTime(timeRemaining)}
          </div>
        )}
      </div>
      <Progress value={progressPercent} className="h-2" />
      {timeRemaining !== undefined && totalTime !== undefined && (
        <Progress 
          value={getTimeProgressPercent()} 
          className="h-1.5" 
          indicatorClassName={
            getTimeProgressPercent() < 20 
              ? "bg-red-500"
              : getTimeProgressPercent() < 50
              ? "bg-yellow-500"
              : "bg-green-500"
          }
        />
      )}
    </div>
  );
}