import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useGetUserAssessmentsQuery, useGetUserCertificatesQuery } from '../../store/api/apiSlice';
import { CertificationLevel } from '../../types';
import MainLayout from '../../components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDate, getCertificationLevelColor } from '../../lib/utils';

export default function DashboardPage() {
  const { user } = useAuth();
  const userId = user?.id || '';
  
  const { data: assessments = [], refetch: refetchAssessments } = useGetUserAssessmentsQuery(undefined, { skip: !userId });
  const { data: certificates = [], refetch: refetchCertificates } = useGetUserCertificatesQuery(undefined, { skip: !userId });
  
  // Refresh data when component mounts
  useEffect(() => {
    if (userId) {
      refetchAssessments();
      refetchCertificates();
    }
  }, [userId, refetchAssessments, refetchCertificates]);
  
  // Get latest assessment and certificate
  const latestAssessment = assessments.length > 0 
    ? assessments.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())[0] 
    : null;
  
  const latestCertificate = certificates.length > 0
    ? certificates.sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime())[0]
    : null;
  
  // Calculate next available step
  const getNextAvailableStep = () => {
    if (!latestAssessment || !latestAssessment.results) return 1;
    
    const completedSteps = assessments
      .filter(a => a.status === 'completed' && a.results)
      .map(a => a.currentStep);
    
    // Check if user has a step 1 assessment with >= 75% score
    const passedStep1 = assessments.some(
      a => a.currentStep === 1 && a.results && a.results.score >= 75
    );
    
    // Check if user has a step 2 assessment with >= 75% score
    const passedStep2 = assessments.some(
      a => a.currentStep === 2 && a.results && a.results.score >= 75
    );
    
    if (!passedStep1) return 1;
    if (!passedStep2) return 2;
    if (!completedSteps.includes(3)) return 3;
    
    return null; // All steps completed
  };
  
  const nextStep = getNextAvailableStep();
  
  // Check if user failed step 1 (score < 25%)
  const failedStep1 = assessments.some(
    a => a.currentStep === 1 && a.results && a.results.score < 25
  );
  
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
        
        {/* Welcome Card */}
        <Card className="mb-8">
          <CardHeader className="pb-2">
            <CardTitle>Welcome, {user?.name}</CardTitle>
            <CardDescription>
              {latestCertificate ? (
                <>Your highest certification is <Badge className={getCertificationLevelColor(latestCertificate.level)}>{latestCertificate.level.toUpperCase()}</Badge></>
              ) : (
                'You have not earned any certifications yet.'
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">
              {nextStep ? (
                failedStep1 ? (
                  "You've failed Step 1 assessment with a score below 25%. Unfortunately, retakes are not allowed according to the policy."
                ) : (
                  `You're ready for Step ${nextStep} of the assessment. Continue your journey to achieve higher certification levels.`
                )
              ) : (
                "Congratulations! You've completed all assessment steps and achieved the highest possible certification."
              )}
            </p>
          </CardContent>
          <CardFooter>
            {nextStep && !failedStep1 && (
              <Link to={`/assessment/${nextStep}`}>
                <Button>
                  Start Step {nextStep} Assessment
                </Button>
              </Link>
            )}
          </CardFooter>
        </Card>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Assessments Taken</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">{assessments.length}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Certificates Earned</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">{certificates.length}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Current Level</CardTitle>
            </CardHeader>
            <CardContent>
              {latestCertificate ? (
                <p className="text-4xl font-bold">{latestCertificate.level.toUpperCase()}</p>
              ) : (
                <p className="text-gray-500">Not certified yet</p>
              )}
            </CardContent>
          </Card>
        </div>
        
        {/* Recent Activity */}
        <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
        <div className="space-y-4 mb-8">
          {assessments.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Latest Assessment</CardTitle>
                <CardDescription>
                  {latestAssessment ? (
                    <>Taken on {formatDate(latestAssessment.startTime)}</>
                  ) : 'No assessments yet'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {latestAssessment && (
                  <div className="space-y-2">
                    <p>
                      <span className="font-medium">Step:</span> {latestAssessment.currentStep}
                    </p>
                    <p>
                      <span className="font-medium">Status:</span> {' '}
                      <Badge variant={latestAssessment.status === 'completed' ? 'default' : 'outline'}>
                        {latestAssessment.status.replace('_', ' ')}
                      </Badge>
                    </p>
                    {latestAssessment.results && (
                      <>
                        <p>
                          <span className="font-medium">Score:</span> {latestAssessment.results.score.toFixed(1)}%
                        </p>
                        <p>
                          <span className="font-medium">Level Achieved:</span>{' '}
                          <Badge className={getCertificationLevelColor(latestAssessment.results.level)}>
                            {latestAssessment.results.level.toUpperCase()}
                          </Badge>
                        </p>
                      </>
                    )}
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Link to="/assessments">
                  <Button variant="outline">View All Assessments</Button>
                </Link>
              </CardFooter>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-gray-500">No assessments taken yet.</p>
                {!failedStep1 && nextStep && (
                  <div className="mt-4 text-center">
                    <Link to={`/assessment/${nextStep}`}>
                      <Button>Start Your First Assessment</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
        
        {/* Quick Links */}
        <h2 className="text-2xl font-bold mb-4">Quick Links</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link to="/assessments" className="h-full">
            <Card className="h-full transition-all hover:border-blue-500">
              <CardHeader>
                <CardTitle>My Assessments</CardTitle>
                <CardDescription>View all your assessment history and results</CardDescription>
              </CardHeader>
            </Card>
          </Link>
          
          <Link to="/certificates" className="h-full">
            <Card className="h-full transition-all hover:border-blue-500">
              <CardHeader>
                <CardTitle>My Certificates</CardTitle>
                <CardDescription>Access and download your earned certificates</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>
      </div>
    </MainLayout>
  );
}