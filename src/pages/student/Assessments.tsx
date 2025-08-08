import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useGetUserAssessmentsQuery } from '../../store/api/apiSlice';
import { Assessment } from '../../types';
import MainLayout from '../../components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { formatDate, getCertificationLevelColor } from '../../lib/utils';

export default function AssessmentsPage() {
  const { user } = useAuth();
  const userId = user?.id || '';
  
  const { data: assessments = [] } = useGetUserAssessmentsQuery(
    undefined,
    { skip: !userId }
  );
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // Filtering and sorting state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  
  // Apply filters and sorting
  const filteredAssessments = assessments
    .filter((assessment) => {
      // Status filter
      if (statusFilter !== 'all' && assessment.status !== statusFilter) {
        return false;
      }
      
      // Search filter (simple implementation)
      if (searchTerm) {
        const searchTermLower = searchTerm.toLowerCase();
        const dateStr = formatDate(assessment.startTime).toLowerCase();
        const stepStr = `step ${assessment.currentStep}`.toLowerCase();
        
        return (
          dateStr.includes(searchTermLower) ||
          stepStr.includes(searchTermLower) ||
          assessment.status.includes(searchTermLower)
        );
      }
      
      return true;
    })
    .sort((a, b) => {
      // Sorting
      if (sortBy === 'date') {
        return sortOrder === 'desc'
          ? new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
          : new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
      } else if (sortBy === 'step') {
        return sortOrder === 'desc'
          ? b.currentStep - a.currentStep
          : a.currentStep - b.currentStep;
      } else if (sortBy === 'score') {
        const scoreA = a.results?.score || 0;
        const scoreB = b.results?.score || 0;
        return sortOrder === 'desc' ? scoreB - scoreA : scoreA - scoreB;
      }
      return 0;
    });
  
  // Calculate pagination
  const totalPages = Math.ceil(filteredAssessments.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredAssessments.slice(indexOfFirstItem, indexOfLastItem);
  
  // Handle pagination changes
  const goToPage = (page: number) => {
    setCurrentPage(page);
  };
  
  // Check if user has failed step 1
  const failedStep1 = assessments.some(
    (a) => a.currentStep === 1 && a.results && a.results.score < 25
  );
  
  // Calculate next available step
  const getNextAvailableStep = () => {
    if (failedStep1) return null;
    
    // Check if user has a step 1 assessment with >= 75% score
    const passedStep1 = assessments.some(
      (a) => a.currentStep === 1 && a.results && a.results.score >= 75
    );
    
    // Check if user has a step 2 assessment with >= 75% score
    const passedStep2 = assessments.some(
      (a) => a.currentStep === 2 && a.results && a.results.score >= 75
    );
    
    const completedStep3 = assessments.some((a) => a.currentStep === 3);
    
    if (!passedStep1) return 1;
    if (!passedStep2) return 2;
    if (!completedStep3) return 3;
    
    return null; // All steps completed
  };
  
  const nextStep = getNextAvailableStep();
  
  // Determine status label and color
  const getStatusDisplay = (assessment: Assessment) => {
    switch (assessment.status) {
      case 'completed':
        return (
          <Badge variant="default">Completed</Badge>
        );
      case 'in_progress':
        return (
          <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">
            In Progress
          </Badge>
        );
      case 'expired':
        return (
          <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300">
            Expired
          </Badge>
        );
      case 'failed':
        return (
          <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-300">
            Failed
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">{assessment.status}</Badge>
        );
    }
  };
  
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <h1 className="text-3xl font-bold mb-4 md:mb-0">My Assessments</h1>
          
          {nextStep && (
            <Link to={`/assessment/${nextStep}`}>
              <Button>Start Step {nextStep} Assessment</Button>
            </Link>
          )}
        </div>
        
        {/* Filter and search controls */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">Filter & Sort</CardTitle>
            <CardDescription>Customize your assessments view</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <label className="text-sm font-medium mb-1 block">Search</label>
                <Input
                  placeholder="Search assessments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Status</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Sort By</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date">Date</SelectItem>
                    <SelectItem value="step">Step</SelectItem>
                    <SelectItem value="score">Score</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Order</label>
                <Select value={sortOrder} onValueChange={setSortOrder}>
                  <SelectTrigger>
                    <SelectValue placeholder="Order" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="desc">Descending</SelectItem>
                    <SelectItem value="asc">Ascending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Assessments table */}
        {filteredAssessments.length > 0 ? (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Step</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Level Achieved</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentItems.map((assessment) => (
                    <TableRow key={assessment.id}>
                      <TableCell className="font-medium">
                        {formatDate(assessment.startTime)}
                      </TableCell>
                      <TableCell>Step {assessment.currentStep}</TableCell>
                      <TableCell>{getStatusDisplay(assessment)}</TableCell>
                      <TableCell>
                        {assessment.results ? `${assessment.results.score.toFixed(1)}%` : '-'}
                      </TableCell>
                      <TableCell>
                        {assessment.results?.level ? (
                          <Badge className={getCertificationLevelColor(assessment.results.level)}>
                            {assessment.results.level.toUpperCase()}
                          </Badge>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {assessment.status === 'completed' ? (
                          <Link to={`/assessment/results/${assessment.id}`}>
                            <Button size="sm" variant="outline">
                              View Results
                            </Button>
                          </Link>
                        ) : assessment.status === 'in_progress' ? (
                          <Link to={`/assessment/${assessment.currentStep}`}>
                            <Button size="sm" variant="default">
                              Continue
                            </Button>
                          </Link>
                        ) : (
                          <Button size="sm" variant="outline" disabled>
                            No Action
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  Showing {indexOfFirstItem + 1}-
                  {Math.min(indexOfLastItem, filteredAssessments.length)} of{' '}
                  {filteredAssessments.length} entries
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  {[...Array(totalPages)].map((_, index) => (
                    <Button
                      key={index}
                      variant={currentPage === index + 1 ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => goToPage(index + 1)}
                    >
                      {index + 1}
                    </Button>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </Card>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500 mb-4">No assessments found</p>
              {nextStep && !failedStep1 ? (
                <Link to={`/assessment/${nextStep}`}>
                  <Button>Start Your First Assessment</Button>
                </Link>
              ) : null}
            </CardContent>
          </Card>
        )}
        
        {/* Info Card */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Assessment Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-medium">Step 1 - Basic Assessment (A1 & A2 levels)</h3>
              <ul className="list-disc pl-5 text-sm text-gray-600">
                <li>Score &lt;25% → Fail, no retake allowed</li>
                <li>25–49.99% → A1 certified</li>
                <li>50–74.99% → A2 certified</li>
                <li>≥75% → A2 certified + Proceed to Step 2</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium">Step 2 - Intermediate Assessment (B1 & B2 levels)</h3>
              <ul className="list-disc pl-5 text-sm text-gray-600">
                <li>&lt;25% → Remain at A2</li>
                <li>25–49.99% → B1 certified</li>
                <li>50–74.99% → B2 certified</li>
                <li>≥75% → B2 certified + Proceed to Step 3</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium">Step 3 - Advanced Assessment (C1 & C2 levels)</h3>
              <ul className="list-disc pl-5 text-sm text-gray-600">
                <li>&lt;25% → Remain at B2</li>
                <li>25–49.99% → C1 certified</li>
                <li>≥50% → C2 certified</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}