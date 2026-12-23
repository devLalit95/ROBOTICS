import { Routes, Route, Navigate } from 'react-router-dom';
import ErrorBoundary from './components/error/ErrorBoundary';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PasswordResetPage from './pages/PasswordResetPage';
import DashboardPage from './pages/DashboardPage';
import SavedScholarshipsPage from './pages/SavedScholarshipsPage';
import RecommendationsPage from './pages/RecommendationsPage';
import PublishedCatalogPage from './pages/PublishedCatalogPage';
import ApplicationsPage from './pages/ApplicationsPage';
import ProfilePage from './pages/ProfilePage';
import UserManagementPage from './pages/UserManagementPage';
import AdminCatalogPage from './pages/AdminCatalogPage';
import ErrorPage from './components/error/ErrorPage';

function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<PasswordResetPage />} />
        <Route path="/reset-password" element={<PasswordResetPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/scholarships" element={<PublishedCatalogPage />} />
        <Route path="/recommendations" element={<RecommendationsPage />} />
        <Route path="/saved" element={<SavedScholarshipsPage />} />
        <Route path="/applications/:id?" element={<ApplicationsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/admin/scholarships" element={<AdminCatalogPage />} />
        <Route path="/admin/users" element={<UserManagementPage />} />
        <Route path="/error" element={<ErrorPage />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default App;
