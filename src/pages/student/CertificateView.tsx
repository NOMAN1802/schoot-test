import { useParams } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const CertificateView = () => {
  const { id } = useParams();

  return (
    <MainLayout>
      <div className="container mx-auto py-8">
        <Card>
          <CardHeader>
            <CardTitle>Certificate #{id}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Certificate view page placeholder.</p>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default CertificateView;