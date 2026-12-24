import { User, Mail, Phone, Calendar, Shield, Pencil } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';
import Button from '../ui/Button';

const UserProfileCard = ({ user, isLoading, onEdit, onToggleStatus, statusDisabled }) => {
  if (isLoading) {
    return (
      <div className="card card--compact animate-pulse">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-surface-sunken"></div>
          <div className="flex-1">
            <div className="h-5 bg-surface-sunken rounded mb-2 w-1/2"></div>
            <div className="h-4 bg-surface-sunken rounded w-1/3"></div>
          </div>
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
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const details = [
    { icon: Mail, label: 'Email', value: user.email || 'N/A' },
    { icon: Phone, label: 'Mobile', value: user.mobile || 'N/A' },
    { icon: Calendar, label: 'Member Since', value: formatDate(user.createdAt) },
    {
      icon: Shield,
      label: 'Account Status',
      value: user.status ? 'Account is active' : 'Account is inactive',
    },
  ];

  return (
    <div className="card card--compact">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-full bg-primary-tint flex items-center justify-center flex-shrink-0">
          <span className="text-h4 font-semibold text-primary">
            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-h4 font-semibold text-text-primary truncate">
            {user.name || 'Unknown User'}
          </h3>
          <div className="flex items-center gap-1.5 mt-1">
            <StatusBadge status="info" label={user.role === 'ADMIN' ? 'Admin' : 'Student'} />
            <StatusBadge status={user.status ? 'active' : 'inactive'} label={user.status ? 'Active' : 'Inactive'} />
          </div>
        </div>
      </div>

      <dl className="space-y-2.5 mb-4">
        {details.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-2.5">
            <Icon className="w-4 h-4 text-text-muted mt-0.5 flex-shrink-0" />
            <div className="min-w-0">
              <dt className="text-body-sm text-text-muted">{label}</dt>
              <dd className="text-body-sm text-text-primary break-words">{value}</dd>
            </div>
          </div>
        ))}
      </dl>

      {(onEdit || onToggleStatus) && (
        <div className="flex items-center gap-2 pt-3 border-t border-border">
          {onEdit && (
            <Button variant="outline" size="small" onClick={onEdit}>
              <Pencil className="w-3.5 h-3.5" /> Edit
            </Button>
          )}
          {onToggleStatus && (
            <Button
              variant={user.status ? 'outline' : 'primary'}
              size="small"
              onClick={onToggleStatus}
              disabled={statusDisabled}
            >
              {user.status ? 'Deactivate' : 'Activate'}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default UserProfileCard;
