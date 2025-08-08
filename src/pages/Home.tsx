import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import MainLayout from '../components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-12">
          <div className="md:w-1/2 space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
              Test School Competency Assessment Platform
            </h1>
            <p className="text-xl text-gray-600">
              Assess and certify your digital competencies through our comprehensive 3-step evaluation process.
            </p>
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="lg">
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <div className="flex gap-4">
                <Link to="/login">
                  <Button variant="outline" size="lg">
                    Log in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="lg">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </div>
          <div className="md:w-1/2">
            <img 
              src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80" 
              alt="Digital Competency Assessment" 
              className="rounded-lg shadow-lg w-full"
            />
          </div>
        </div>
        
        {/* Features Section */}
        <div className="py-12">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-t-4 border-blue-500">
              <CardContent className="pt-6">
                <div className="bg-blue-100 text-blue-700 w-10 h-10 rounded-full flex items-center justify-center font-bold mb-4">1</div>
                <h3 className="text-xl font-bold mb-2">Step 1: Basic Assessment</h3>
                <p className="text-gray-600">
                  Test your A1 & A2 level competencies. Pass with 75% or higher to advance to Step 2.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-t-4 border-green-500">
              <CardContent className="pt-6">
                <div className="bg-green-100 text-green-700 w-10 h-10 rounded-full flex items-center justify-center font-bold mb-4">2</div>
                <h3 className="text-xl font-bold mb-2">Step 2: Intermediate Assessment</h3>
                <p className="text-gray-600">
                  Evaluate your B1 & B2 level skills. Score 75% or higher to proceed to the final step.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-t-4 border-purple-500">
              <CardContent className="pt-6">
                <div className="bg-purple-100 text-purple-700 w-10 h-10 rounded-full flex items-center justify-center font-bold mb-4">3</div>
                <h3 className="text-xl font-bold mb-2">Step 3: Advanced Assessment</h3>
                <p className="text-gray-600">
                  Master C1 & C2 level competencies. Achieve 50% or higher for the highest certification.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
        
        {/* Benefits Section */}
        <div className="bg-gray-50 rounded-lg p-8 mb-12">
          <h2 className="text-3xl font-bold text-center mb-8">Why Choose Our Platform</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex flex-col items-center text-center p-4">
              <div className="bg-blue-100 p-3 rounded-full mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-bold mb-2">Structured Learning Path</h3>
              <p className="text-gray-600 text-sm">Progressive assessment from basic to advanced skills</p>
            </div>
            
            <div className="flex flex-col items-center text-center p-4">
              <div className="bg-green-100 p-3 rounded-full mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <h3 className="font-bold mb-2">Comprehensive Coverage</h3>
              <p className="text-gray-600 text-sm">Tests across 22 essential digital competencies</p>
            </div>
            
            <div className="flex flex-col items-center text-center p-4">
              <div className="bg-red-100 p-3 rounded-full mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-bold mb-2">Time-Managed Tests</h3>
              <p className="text-gray-600 text-sm">Structured environment with reasonable time limits</p>
            </div>
            
            <div className="flex flex-col items-center text-center p-4">
              <div className="bg-purple-100 p-3 rounded-full mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="font-bold mb-2">Official Certification</h3>
              <p className="text-gray-600 text-sm">Receive recognized digital certificates for your achievements</p>
            </div>
          </div>
        </div>
        
        {/* CTA Section */}
        <div className="text-center py-8">
          <h2 className="text-3xl font-bold mb-4">Ready to Test Your Skills?</h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Start your digital competency assessment journey today and get certified in your areas of expertise.
          </p>
          {!isAuthenticated && (
            <Link to="/register">
              <Button size="lg" className="px-8">
                Get Started Now
              </Button>
            </Link>
          )}
        </div>
      </div>
    </MainLayout>
  );
}