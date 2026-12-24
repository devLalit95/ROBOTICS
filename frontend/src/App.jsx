import { Routes, Route, Navigate } from 'react-router-dom';
import ErrorBoundary from './components/error/ErrorBoundary';
import { RequireStudent, RequireAdmin, RequireGuest, RoleHome } from './components/auth/RouteGuards';
import { ADMIN_HOME } from './constants/roles';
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
import AdminDashboardPage from './pages/AdminDashboardPage';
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

        {/* Student portal — STUDENT role only (admins are redirected to /admin/dashboard) */}
        <Route path="/dashboard" element={<RequireStudent><DashboardPage /></RequireStudent>} />
        <Route path="/scholarships" element={<RequireStudent><PublishedCatalogPage /></RequireStudent>} />
        <Route path="/scholarships/:id" element={<RequireStudent><ScholarshipDetailsPage /></RequireStudent>} />
        <Route path="/recommendations" element={<RequireStudent><RecommendationsPage /></RequireStudent>} />
        <Route path="/saved" element={<RequireStudent><SavedScholarshipsPage /></RequireStudent>} />
        <Route path="/applications/:id?" element={<RequireStudent><ApplicationsPage /></RequireStudent>} />
        <Route path="/profile" element={<RequireStudent><ProfilePage /></RequireStudent>} />
        <Route path="/documents" element={<RequireStudent><DocumentsPage /></RequireStudent>} />
        <Route path="/eligibility/:id?" element={<RequireStudent><EligibilityCheckerPage /></RequireStudent>} />
        <Route path="/eligibility/result/:id" element={<RequireStudent><EligibilityResultPage /></RequireStudent>} />
        <Route path="/simulator" element={<RequireStudent><WhatIfSimulatorPage /></RequireStudent>} />
        <Route path="/assistant" element={<RequireStudent><AIAssistantPage /></RequireStudent>} />

        {/* Admin portal — ADMIN role only (students are redirected to /dashboard) */}
        <Route path="/admin" element={<Navigate to={ADMIN_HOME} replace />} />
        <Route path="/admin/dashboard" element={<RequireAdmin><AdminDashboardPage /></RequireAdmin>} />
        <Route path="/admin/scholarships" element={<RequireAdmin><AdminCatalogPage /></RequireAdmin>} />
        <Route path="/admin/rules" element={<RequireAdmin><AdminRulesPage /></RequireAdmin>} />
        <Route path="/admin/rpa" element={<RequireAdmin><AdminRpaPage /></RequireAdmin>} />
        <Route path="/admin/audit" element={<RequireAdmin><AdminAuditPage /></RequireAdmin>} />
        <Route path="/admin/users" element={<RequireAdmin><UserManagementPage /></RequireAdmin>} />

        <Route path="/error" element={<ErrorPage />} />
        <Route path="/" element={<RoleHome />} />
        <Route path="*" element={<ErrorPage title="Page not found" message="The page you are looking for does not exist." />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default App;
