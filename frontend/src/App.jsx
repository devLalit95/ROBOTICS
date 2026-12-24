import { Routes, Route, Navigate } from 'react-router-dom';
import ErrorBoundary from './components/error/ErrorBoundary';
import { RequireAuth, RequireAdmin, RequireGuest } from './components/auth/RouteGuards';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PasswordResetPage from './pages/PasswordResetPage';
import DashboardPage from './pages/DashboardPage';
import PublishedCatalogPage from './pages/PublishedCatalogPage';
import ScholarshipDetailsPage from './pages/ScholarshipDetailsPage';
import RecommendationsPage from './pages/RecommendationsPage';
import SavedScholarshipsPage from './pages/SavedScholarshipsPage';
import ApplicationsPage from './pages/ApplicationsPage';
import ProfilePage from './pages/ProfilePage';
import DocumentsPage from './pages/DocumentsPage';
import EligibilityCheckerPage from './pages/EligibilityCheckerPage';
import EligibilityResultPage from './pages/EligibilityResultPage';
import WhatIfSimulatorPage from './pages/WhatIfSimulatorPage';
import AIAssistantPage from './pages/AIAssistantPage';
import AdminCatalogPage from './pages/AdminCatalogPage';
import AdminRulesPage from './pages/AdminRulesPage';
import AdminRpaPage from './pages/AdminRpaPage';
import AdminAuditPage from './pages/AdminAuditPage';
import UserManagementPage from './pages/UserManagementPage';
import ErrorPage from './components/error/ErrorPage';

function App() {
  return (
    <ErrorBoundary>
      <Routes>
        {/* Public auth pages */}
        <Route path="/login" element={<RequireGuest><LoginPage /></RequireGuest>} />
        <Route path="/register" element={<RequireGuest><RegisterPage /></RequireGuest>} />
        <Route path="/forgot-password" element={<RequireGuest><PasswordResetPage /></RequireGuest>} />
        <Route path="/reset-password" element={<RequireGuest><PasswordResetPage /></RequireGuest>} />

        {/* Authenticated student pages */}
        <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
        <Route path="/scholarships" element={<RequireAuth><PublishedCatalogPage /></RequireAuth>} />
        <Route path="/scholarships/:id" element={<RequireAuth><ScholarshipDetailsPage /></RequireAuth>} />
        <Route path="/recommendations" element={<RequireAuth><RecommendationsPage /></RequireAuth>} />
        <Route path="/saved" element={<RequireAuth><SavedScholarshipsPage /></RequireAuth>} />
        <Route path="/applications/:id?" element={<RequireAuth><ApplicationsPage /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
        <Route path="/documents" element={<RequireAuth><DocumentsPage /></RequireAuth>} />
        <Route path="/eligibility/:id?" element={<RequireAuth><EligibilityCheckerPage /></RequireAuth>} />
        <Route path="/eligibility/result/:id" element={<RequireAuth><EligibilityResultPage /></RequireAuth>} />
        <Route path="/simulator" element={<RequireAuth><WhatIfSimulatorPage /></RequireAuth>} />
        <Route path="/assistant" element={<RequireAuth><AIAssistantPage /></RequireAuth>} />

        {/* Admin-only pages */}
        <Route path="/admin/scholarships" element={<RequireAdmin><AdminCatalogPage /></RequireAdmin>} />
        <Route path="/admin/rules" element={<RequireAdmin><AdminRulesPage /></RequireAdmin>} />
        <Route path="/admin/rpa" element={<RequireAdmin><AdminRpaPage /></RequireAdmin>} />
        <Route path="/admin/audit" element={<RequireAdmin><AdminAuditPage /></RequireAdmin>} />
        <Route path="/admin/users" element={<RequireAdmin><UserManagementPage /></RequireAdmin>} />

        <Route path="/error" element={<ErrorPage />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<ErrorPage title="Page not found" message="The page you are looking for does not exist." />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default App;
