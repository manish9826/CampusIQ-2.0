import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PageLoader } from './components/UI';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const PredictPage = lazy(() => import('./pages/PredictPage'));
const PredictionResultPage = lazy(() => import('./pages/PredictionResultPage'));
const SkillAnalyzerPage = lazy(() => import('./pages/SkillAnalyzerPage'));
const ReadinessPage = lazy(() => import('./pages/ReadinessPage'));
const RoadmapPage = lazy(() => import('./pages/RoadmapPage'));
const CompanyInsightsPage = lazy(() => import('./pages/CompanyInsightsPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const SimulatorPage = lazy(() => import('./pages/SimulatorPage'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Suspense
            fallback={
              <div className="min-h-screen bg-obsidian flex items-center justify-center">
                <PageLoader label="Loading CampusIQ..." />
              </div>
            }
          >
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* Protected dashboard & intelligence routes */}
              <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
              <Route path="/predict" element={<ProtectedRoute><PredictPage /></ProtectedRoute>} />
              <Route path="/results/:id" element={<ProtectedRoute><PredictionResultPage /></ProtectedRoute>} />
              <Route path="/skills" element={<ProtectedRoute><SkillAnalyzerPage /></ProtectedRoute>} />
              <Route path="/readiness" element={<ProtectedRoute><ReadinessPage /></ProtectedRoute>} />
              <Route path="/roadmap" element={<ProtectedRoute><RoadmapPage /></ProtectedRoute>} />
              <Route path="/insights" element={<ProtectedRoute><CompanyInsightsPage /></ProtectedRoute>} />
              <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
              <Route path="/simulator" element={<ProtectedRoute><SimulatorPage /></ProtectedRoute>} />
              <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

              {/* 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
