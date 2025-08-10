import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Clock, Award, Download, Share2 } from "lucide-react";

interface ResultDisplayProps {
  title: string;
  score: number;
  passingScore: number;
  status: "passed" | "failed";
  timeSpent: number;
  showCertificate?: boolean;
}

export function ResultDisplay({
  title,
  score,
  passingScore,
  status,
  timeSpent,
  showCertificate = false,
}: ResultDisplayProps) {
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${remainingMinutes}m ${remainingSeconds}s`;
    }
    return `${minutes}m ${remainingSeconds}s`;
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl">{title}</CardTitle>
        <CardDescription>Assessment Results</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-background border-4 border-muted">
            <span className="text-3xl font-bold">{score}%</span>
          </div>
          <div>
            <Badge variant={status === "passed" ? "default" : "destructive"} className="text-xs">
              {status === "passed" ? (
                <CheckCircle2 className="mr-1 h-3 w-3" />
              ) : (
                <XCircle className="mr-1 h-3 w-3" />
              )}
              {status === "passed" ? "Passed" : "Failed"}
            </Badge>
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <div className="text-sm flex justify-between">
              <span>Your Score</span>
              <span className="font-medium">{score}%</span>
            </div>
            <Progress value={score} className="h-2" />
          </div>
          
          <div className="space-y-1">
            <div className="text-sm flex justify-between">
              <span>Passing Score</span>
              <span className="font-medium">{passingScore}%</span>
            </div>
            <Progress value={passingScore} className="h-2 opacity-50" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-muted/50 rounded-md flex items-center">
            <Clock className="h-5 w-5 mr-2 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Time Spent</p>
              <p className="text-xl">{formatTime(timeSpent)}</p>
            </div>
          </div>
          
          <div className="p-4 bg-muted/50 rounded-md flex items-center">
            <Award className="h-5 w-5 mr-2 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Status</p>
              <p className="text-xl capitalize">{status}</p>
            </div>
          </div>
        </div>

        {status === "passed" && showCertificate && (
          <div className="border rounded-md p-4 flex items-center justify-between bg-green-50 dark:bg-green-900/20">
            <div className="space-y-1">
              <h4 className="font-medium">Certificate Available</h4>
              <p className="text-sm text-muted-foreground">
                Congratulations! You've earned a certificate for this assessment.
              </p>
            </div>
            <div className="flex space-x-2">
              <Button size="sm" variant="outline">
                <Share2 className="mr-1 h-4 w-4" /> Share
              </Button>
              <Button size="sm">
                <Download className="mr-1 h-4 w-4" /> Download
              </Button>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col space-y-3 sm:flex-row sm:justify-between sm:space-y-0">
        <Button variant="outline" asChild>
          <Link to="/dashboard">Back to Dashboard</Link>
        </Button>
        <Button asChild>
          <Link to="/assessments/available">Take Another Assessment</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}