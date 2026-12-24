import { Shield, Edit, CheckCircle, XCircle } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';

const UserTable = ({ users, isLoading, onEdit, onToggleStatus, statusDisabled, onSelect, selectedUser }) => {
  if (isLoading) {
    return (
      <div className="card">
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4 p-4 border-b border-border animate-pulse">
              <div className="w-10 h-10 rounded-full bg-surface-sunken"></div>
              <div className="flex-1">
                <div className="h-4 bg-surface-sunken rounded w-1/3 mb-2"></div>
                <div className="h-3 bg-surface-sunken rounded w-1/4"></div>
              </div>
              <div className="h-8 bg-surface-sunken rounded w-20"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!users || users.length === 0) {
    return (
      <div className="card text-center py-12">
        <Shield className="w-12 h-12 text-text-muted mx-auto mb-4" />
        <p className="text-body text-text-muted mb-4">No users found</p>
        <p className="text-body-sm text-text-secondary">
          Users will appear here once they register in the system.
        </p>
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

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-4 py-3 text-label font-medium text-text-secondary whitespace-nowrap">
                User
              </th>
              <th className="text-left px-4 py-3 text-label font-medium text-text-secondary whitespace-nowrap">
                Email
              </th>
              <th className="text-left px-4 py-3 text-label font-medium text-text-secondary whitespace-nowrap">
                Role
              </th>
              <th className="text-left px-4 py-3 text-label font-medium text-text-secondary whitespace-nowrap">
                Status
              </th>
              <th className="text-left px-4 py-3 text-label font-medium text-text-secondary whitespace-nowrap">
                Joined
              </th>
              <th className="text-right px-4 py-3 text-label font-medium text-text-secondary whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const selected = selectedUser?.id === user.id;
              return (
                <tr
                  key={user.id}
                  onClick={() => onSelect?.(user)}
                  className={`border-b border-border transition-colors ${
                    selected
                      ? 'bg-primary-tint shadow-[inset_3px_0_0_var(--color-primary)]'
                      : 'hover:bg-surface-sunken'
                  } ${onSelect ? 'cursor-pointer' : ''}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-tint flex items-center justify-center flex-shrink-0">
                        <span className="text-body-sm font-semibold text-primary">
                          {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-body font-medium text-text-primary whitespace-nowrap">
                          {user.name || 'Unknown User'}
                        </p>
                        <p className="text-body-sm text-text-muted whitespace-nowrap">
                          {user.mobile || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-body text-text-primary whitespace-nowrap" title={user.email}>
                      {user.email || 'N/A'}
                    </p>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <StatusBadge status="info" label={user.role === 'ADMIN' ? 'Admin' : 'Student'} />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <StatusBadge status={user.status ? 'active' : 'inactive'} label={user.status ? 'Active' : 'Inactive'} />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <p className="text-body-sm text-text-secondary">{formatDate(user.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); onToggleStatus(user); }}
                        disabled={statusDisabled?.(user)}
                        className="p-1.5 hover:bg-surface-sunken rounded transition-colors disabled:opacity-50"
                        title={user.status ? 'Deactivate user' : 'Activate user'}
                      >
                        {user.status ? (
                          <XCircle className="w-4 h-4 text-error" />
                        ) : (
                          <CheckCircle className="w-4 h-4 text-success" />
                        )}
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); onEdit(user); }}
                        className="p-1.5 hover:bg-surface-sunken rounded transition-colors"
                        title="Edit user"
                      >
                        <Edit className="w-4 h-4 text-text-secondary" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserTable;
