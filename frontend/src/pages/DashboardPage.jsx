import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, BookOpen, Shield, Users, Settings } from 'lucide-react';
import Button from '../components/ui/Button';
import authService from '../services/authService';

const DashboardPage = () => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();

  const handleLogout = async () => {
    await authService.logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'ADMIN';

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8">
        <div className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-h1 font-semibold text-text-primary mb-2">
                Welcome to ScholarAssist
              </h1>
              <p className="text-body text-text-secondary">
                Smart Scholarship Eligibility Assistant
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="medium"
                onClick={() => navigate('/profile')}
                className="flex items-center gap-2"
              >
                <User className="w-4 h-4" />
                Profile
              </Button>
              <Button
                variant="outline"
                size="medium"
                onClick={handleLogout}
                className="flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>

        {user && (
          <div className="space-y-6">
            {/* User Information Card */}
            <div className="card">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-primary-tint rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-h3 font-semibold text-text-primary">
                    {user.name}
                  </h2>
                  <p className="text-body-sm text-text-secondary">{user.email}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <span className="status-badge status-badge--info">
                  {user.role}
                </span>
                <span className="status-badge status-badge--success">
                  Active
                </span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div 
                className="card card--interactive cursor-pointer"
                onClick={() => navigate('/scholarships')}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-primary-tint rounded-lg flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="text-h4 font-semibold text-text-primary">
                    Scholarships
                  </h3>
                </div>
                <p className="text-body-sm text-text-secondary">
                  Browse and search available scholarships
                </p>
              </div>

              <div 
                className="card card--interactive cursor-pointer"
                onClick={() => navigate('/eligibility')}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-success-tint rounded-lg flex items-center justify-center">
                    <Shield className="w-5 h-5 text-success" />
                  </div>
                  <h3 className="text-h4 font-semibold text-text-primary">
                    Check Eligibility
                  </h3>
                </div>
                <p className="text-body-sm text-text-secondary">
                  Check your eligibility for scholarships
                </p>
              </div>

              {isAdmin && (
                <div 
                  className="card card--interactive cursor-pointer"
                  onClick={() => navigate('/admin/users')}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-ai-tint rounded-lg flex items-center justify-center">
                      <Users className="w-5 h-5 text-ai" />
                    </div>
                    <h3 className="text-h4 font-semibold text-text-primary">
                      User Management
                    </h3>
                  </div>
                  <p className="text-body-sm text-text-secondary">
                    Manage user accounts and permissions
                  </p>
                </div>
              )}

              <div 
                className="card card--interactive cursor-pointer"
                onClick={() => navigate('/settings')}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-surface-sunken rounded-lg flex items-center justify-center">
                    <Settings className="w-5 h-5 text-text-secondary" />
                  </div>
                  <h3 className="text-h4 font-semibold text-text-primary">
                    Settings
                  </h3>
                </div>
                <p className="text-body-sm text-text-secondary">
                  Manage your account settings
                </p>
              </div>
            </div>

            {/* Module Progress */}
            <div className="card">
              <h2 className="text-h3 font-semibold text-text-primary mb-4">
                Implementation Progress
              </h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-success-tint rounded-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-success rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                    <span className="text-body text-text-primary">Module 1: Authentication</span>
                  </div>
                  <span className="text-body-sm text-success font-medium">Completed</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-success-tint rounded-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-success rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                    <span className="text-body text-text-primary">Module 15: Error Handling & Monitoring</span>
                  </div>
                  <span className="text-body-sm text-success font-medium">Completed</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-success-tint rounded-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-success rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                    <span className="text-body text-text-primary">Module 2: User Management</span>
                  </div>
                  <span className="text-body-sm text-success font-medium">Completed</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-surface-sunken rounded-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-border rounded-full flex items-center justify-center">
                      <span className="text-text-muted text-xs">○</span>
                    </div>
                    <span className="text-body text-text-primary">Module 3: Student Profile</span>
                  </div>
                  <span className="text-body-sm text-text-muted font-medium">Pending</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-surface-sunken rounded-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-border rounded-full flex items-center justify-center">
                      <span className="text-text-muted text-xs">○</span>
                    </div>
                    <span className="text-body text-text-primary">Module 4: Scholarship Management</span>
                  </div>
                  <span className="text-body-sm text-text-muted font-medium">Pending</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
