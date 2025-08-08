import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';

import { store, persistor } from './store';
import HomePage from './pages/Home';
import LoginPage from './pages/auth/Login';
import RegisterPage from './pages/auth/Register';
import ForgotPasswordPage from './pages/auth/ForgotPassword';
import ResetPasswordPage from './pages/auth/ResetPassword';
import DashboardPage from './pages/student/Dashboard';
import AssessmentsPage from './pages/student/Assessments';
import AssessmentStepPage from './pages/student/AssessmentStep';
import AssessmentResultsPage from './pages/student/AssessmentResults';
import CertificatesPage from './pages/student/Certificates';
import CertificateViewPage from './pages/student/CertificateView';
// Admin pages imports removed - these files don't exist

import PrivateRoute from './components/auth/PrivateRoute';
import AdminRoute from './components/auth/AdminRoute';
import { initializeLocalStorage } from './services/localStorage';

// Initialize localStorage with demo data
initializeLocalStorage();

function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <TooltipProvider>
          <Toaster />
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              
              {/* Student Routes */}
              <Route path="/dashboard" element={
                <PrivateRoute>
                  <DashboardPage />
                </PrivateRoute>
              } />
              <Route path="/assessments" element={
                <PrivateRoute>
                  <AssessmentsPage />
                </PrivateRoute>
              } />
              <Route path="/assessment/:step" element={
                <PrivateRoute>
                  <AssessmentStepPage />
                </PrivateRoute>
              } />
              <Route path="/assessment/results/:id" element={
                <PrivateRoute>
                  <AssessmentResultsPage />
                </PrivateRoute>
              } />
              <Route path="/certificates" element={
                <PrivateRoute>
                  <CertificatesPage />
                </PrivateRoute>
              } />
              <Route path="/certificate/:id" element={
                <PrivateRoute>
                  <CertificateViewPage />
                </PrivateRoute>
              } />
              
              {/* Admin Routes - Removed (files don't exist) */}
              
              {/* 404 Route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </PersistGate>
    </Provider>
  );
}

export default App;