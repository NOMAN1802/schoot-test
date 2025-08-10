import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ResultDisplay } from "@/components/assessment/ResultDisplay";
import { Button } from "@/components/ui/button";

interface AssessmentResult {
  assessmentId: string;
  title: string;
  score: number;
  passingScore: number;
  status: "passed" | "failed";
  timeSpent: number;
}

export default function ResultsPage() {
  const navigate = useNavigate();
  const [result, setResult] = useState<AssessmentResult | null>(null);

  useEffect(() => {
    // Get result from session storage (in a real app, we might fetch from API)
    const storedResult = sessionStorage.getItem("assessmentResult");
    
    if (storedResult) {
      setResult(JSON.parse(storedResult));
    } else {
      // No result found, redirect to dashboard
      navigate("/dashboard");
    }
  }, [navigate]);

  if (!result) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <p>Loading result...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Assessment Results</h1>
          <p className="text-muted-foreground mt-2">
            Review your performance and see your score
          </p>
        </div>

        <ResultDisplay
          title={result.title}
          score={result.score}
          passingScore={result.passingScore}
          status={result.status}
          timeSpent={result.timeSpent}
          showCertificate={result.status === "passed"}
        />
        
        <div className="border-t pt-6 space-y-4">
          <h2 className="text-xl font-semibold">What's Next?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.status === "passed" ? (
              <>
                <Button variant="outline" className="h-auto py-6 flex flex-col items-center justify-center" onClick={() => navigate("/certificates")}>
                  <span className="text-lg font-medium">View Your Certificate</span>
                  <span className="text-sm text-muted-foreground mt-1">
                    Download and share your achievement
                  </span>
                </Button>
                <Button className="h-auto py-6 flex flex-col items-center justify-center" onClick={() => navigate("/assessments/available")}>
                  <span className="text-lg font-medium">Take Next Level Assessment</span>
                  <span className="text-sm text-muted-foreground mt-1">
                    Challenge yourself with more advanced topics
                  </span>
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" className="h-auto py-6 flex flex-col items-center justify-center" onClick={() => navigate("/dashboard")}>
                  <span className="text-lg font-medium">Review Learning Materials</span>
                  <span className="text-sm text-muted-foreground mt-1">
                    Study the topics you need to improve
                  </span>
                </Button>
                <Button className="h-auto py-6 flex flex-col items-center justify-center" onClick={() => navigate(`/assessment/${result.assessmentId}`)}>
                  <span className="text-lg font-medium">Try Again</span>
                  <span className="text-sm text-muted-foreground mt-1">
                    Retake this assessment to improve your score
                  </span>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}