import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useGetUserCertificatesQuery } from '../../store/api/apiSlice';
import MainLayout from '../../components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, Award, FileText } from 'lucide-react';
import { formatDate, getCertificationLevelColor } from '../../lib/utils';

export default function CertificatesPage() {
  const { user } = useAuth();
  const userId = user?.id || '';
  
  const { data: certificates = [] } = useGetUserCertificatesQuery(
    undefined,
    { skip: !userId }
  );
  
  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  
  // Filter certificates based on search
  const filteredCertificates = certificates.filter((cert) => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      cert.level.toLowerCase().includes(searchLower) ||
      formatDate(cert.issueDate).toLowerCase().includes(searchLower) ||
      cert.verificationCode.toLowerCase().includes(searchLower)
    );
  });
  
  // Sort certificates by date (newest first)
  const sortedCertificates = [...filteredCertificates].sort(
    (a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()
  );
  
  // Get highest certification level
  const highestCertificate = certificates.length
    ? certificates.reduce((highest, current) => {
        const levels = {
          'c2': 6,
          'c1': 5,
          'b2': 4,
          'b1': 3,
          'a2': 2,
          'a1': 1,
        };
        
        const currentLevel = levels[current.level as keyof typeof levels] || 0;
        const highestLevel = levels[highest.level as keyof typeof levels] || 0;
        
        return currentLevel > highestLevel ? current : highest;
      })
    : null;
  
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">My Certificates</h1>
        
        {/* Summary Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">Certification Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="flex items-center space-x-4">
                <div className="bg-blue-100 p-3 rounded-full">
                  <Award className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Certificates</p>
                  <p className="text-2xl font-bold">{certificates.length}</p>
                </div>
              </div>
              
              <div className="h-12 w-px bg-gray-200 hidden md:block" />
              
              <div className="flex items-center space-x-4">
                <div className="bg-purple-100 p-3 rounded-full">
                  <FileText className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Highest Level Achieved</p>
                  {highestCertificate ? (
                    <div className="flex items-center">
                      <Badge className={getCertificationLevelColor(highestCertificate.level)}>
                        {highestCertificate.level.toUpperCase()}
                      </Badge>
                    </div>
                  ) : (
                    <p className="text-gray-500">No certifications yet</p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search certificates..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        {/* Certificates Table */}
        {sortedCertificates.length > 0 ? (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Level</TableHead>
                    <TableHead>Issue Date</TableHead>
                    <TableHead>Verification Code</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedCertificates.map((certificate) => (
                    <TableRow key={certificate.id}>
                      <TableCell>
                        <Badge className={getCertificationLevelColor(certificate.level)}>
                          {certificate.level.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(certificate.issueDate)}</TableCell>
                      <TableCell>
                        <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                          {certificate.verificationCode}
                        </code>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link to={`/certificate/${certificate.id}`}>
                          <Button size="sm" variant="outline">
                            View Certificate
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Award className="h-16 w-16 mx-auto text-gray-300 mb-4" />
              {searchTerm ? (
                <>
                  <h3 className="text-lg font-medium mb-2">No certificates match your search</h3>
                  <p className="text-gray-500 mb-4">
                    Try adjusting your search terms or clear the search.
                  </p>
                  <Button variant="outline" onClick={() => setSearchTerm('')}>
                    Clear Search
                  </Button>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-medium mb-2">No certificates yet</h3>
                  <p className="text-gray-500 mb-4">
                    Complete assessments to earn your certificates.
                  </p>
                  <Link to="/assessments">
                    <Button>Take an Assessment</Button>
                  </Link>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}