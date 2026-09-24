import React from 'react';
import { User, Mail, Phone, Calendar, Shield, CheckCircle, XCircle } from 'lucide-react';

const UserProfileCard = ({ user, isLoading, onEdit }) => {
  if (isLoading) {
    return (
      <div className="card animate-pulse">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-surface-sunken"></div>
          <div className="flex-1">
            <div className="h-6 bg-surface-sunken rounded mb-2 w-1/2"></div>
            <div className="h-4 bg-surface-sunken rounded w-1/3"></div>
          </div>
        </div>
        <div className="space-y-3">
          <div className="h-4 bg-surface-sunken rounded w-full"></div>
          <div className="h-4 bg-surface-sunken rounded w-2/3"></div>
          <div className="h-4 bg-surface-sunken rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="card text-center py-8">
        <User className="w-12 h-12 text-text-muted mx-auto mb-4" />
        <p className="text-body text-text-muted">No user data available</p>
      </div>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary-tint flex items-center justify-center">
            <span className="text-h3 font-semibold text-primary">
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </span>
          </div>
          <div>
            <h3 className="text-h3 font-semibold text-text-primary mb-1">
              {user.name || 'Unknown User'}
            </h3>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-1 rounded-full text-body-sm font-medium ${
                user.status 
                  ? 'bg-success-tint text-success' 
                  : 'bg-error-tint text-error'
              }`}>
                {user.status ? 'Active' : 'Inactive'}
              </span>
              <span className="px-2 py-1 rounded-full bg-primary-tint text-primary text-body-sm font-medium">
                {user.role || 'STUDENT'}
              </span>
            </div>
          </div>
        </div>
        {onEdit && (
          <button
            onClick={onEdit}
            className="text-text-link hover:underline text-body-sm"
          >
            Edit Profile
          </button>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <Mail className="w-5 h-5 text-text-muted mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-body-sm text-text-muted mb-1">Email</p>
            <p className="text-body text-text-primary">{user.email || 'N/A'}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Phone className="w-5 h-5 text-text-muted mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-body-sm text-text-muted mb-1">Mobile</p>
            <p className="text-body text-text-primary">{user.mobile || 'N/A'}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Calendar className="w-5 h-5 text-text-muted mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-body-sm text-text-muted mb-1">Member Since</p>
            <p className="text-body text-text-primary">{formatDate(user.createdAt)}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-text-muted mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-body-sm text-text-muted mb-1">Account Status</p>
            <div className="flex items-center gap-2">
              {user.status ? (
                <CheckCircle className="w-4 h-4 text-success" />
              ) : (
                <XCircle className="w-4 h-4 text-error" />
              )}
              <p className="text-body text-text-primary">
                {user.status ? 'Account is active' : 'Account is inactive'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileCard;