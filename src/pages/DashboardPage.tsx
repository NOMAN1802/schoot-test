import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useLocalStorage } from "@/hooks/useLocalStorage";

// Mock data for dashboard
const MOCK_ASSESSMENTS = [
  {
    id: "1",
    title: "JavaScript Fundamentals",
    description: "Test your knowledge of JavaScript basics including variables, functions, and control flow.",
    timeLimit: 45, // minutes
    level: "beginner",
    status: "available",
  },
  {
    id: "2",
    title: "Advanced React Concepts",
    description: "Evaluate your understanding of React hooks, context API, and performance optimization.",
    timeLimit: 60, // minutes
    level: "intermediate",
    status: "available",
  },
  {
    id: "3",
    title: "Database Design Principles",
    description: "Test your knowledge of relational database design, normalization, and SQL.",
    timeLimit: 90, // minutes
    level: "advanced",
    status: "available",
  },
];

const MOCK_USER_STATS = {
  assessmentsTaken: 5,
  assessmentsPassed: 4,
  averageScore: 82,
  certificatesEarned: 3,
  lastAssessmentDate: "2023-06-15",
  completionRate: 80,
};

export default function DashboardPage() {
  const { getItem } = useLocalStorage();
  const [userName, setUserName] = useState<string>("User");
  const [userRole, setUserRole] = useState<string>("student");

  useEffect(() => {
    const userString = getItem("user");
    if (userString) {
      const userData = JSON.parse(userString);
      setUserName(userData.name || "User");
      setUserRole(userData.role || "student");
    }
  }, [getItem]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome, {userName}</h1>
          <p className="text-muted-foreground">
            Here's an overview of your assessments and progress
          </p>
        </div>
        <Button asChild>
          <Link to="/assessments/available">Take New Assessment</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Assessments Taken</CardDescription>
            <CardTitle className="text-2xl">{MOCK_USER_STATS.assessmentsTaken}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pass Rate</CardDescription>
            <CardTitle className="text-2xl">{MOCK_USER_STATS.completionRate}%</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={MOCK_USER_STATS.completionRate} className="h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Average Score</CardDescription>
            <CardTitle className="text-2xl">{MOCK_USER_STATS.averageScore}%</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Certificates</CardDescription>
            <CardTitle className="text-2xl">{MOCK_USER_STATS.certificatesEarned}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <h2 className="text-2xl font-semibold mt-6">Available Assessments</h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {MOCK_ASSESSMENTS.map((assessment) => (
          <Card key={assessment.id} className="overflow-hidden">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{assessment.title}</CardTitle>
                <Badge variant={
                  assessment.level === "beginner" ? "default" : 
                  assessment.level === "intermediate" ? "secondary" : 
                  "destructive"
                }>
                  {assessment.level}
                </Badge>
              </div>
              <CardDescription>{assessment.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm">
                <div className="flex justify-between text-muted-foreground mb-1">
                  <span>Time Limit:</span>
                  <span>{assessment.timeLimit} minutes</span>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full">
                <Link to={`/assessment/${assessment.id}`}>Start Assessment</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <h2 className="text-2xl font-semibold mt-6">Recent Certifications</h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>JavaScript Fundamentals</CardTitle>
            <CardDescription>Issued on June 1, 2023</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Level:</span>
                <Badge>Beginner</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Score:</span>
                <span>85%</span>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" size="sm" asChild>
              <Link to="/certificates/view/1">View</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/certificates/download/1">Download</Link>
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>React Development</CardTitle>
            <CardDescription>Issued on May 15, 2023</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Level:</span>
                <Badge variant="secondary">Intermediate</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Score:</span>
                <span>78%</span>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" size="sm" asChild>
              <Link to="/certificates/view/2">View</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/certificates/download/2">Download</Link>
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Database Management</CardTitle>
            <CardDescription>Issued on April 22, 2023</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Level:</span>
                <Badge variant="destructive">Advanced</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Score:</span>
                <span>92%</span>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" size="sm" asChild>
              <Link to="/certificates/view/3">View</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/certificates/download/3">Download</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}