import { Shield, CheckCircle, XCircle, Edit, Trash2 } from 'lucide-react';

const UserTable = ({ users, isLoading, onEdit, onDelete, onToggleStatus, onSelect, selectedUser }) => {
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
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-6 py-4 text-label font-medium text-text-secondary">
                User
              </th>
              <th className="text-left px-6 py-4 text-label font-medium text-text-secondary">
                Email
              </th>
              <th className="text-left px-6 py-4 text-label font-medium text-text-secondary">
                Role
              </th>
              <th className="text-left px-6 py-4 text-label font-medium text-text-secondary">
                Status
              </th>
              <th className="text-left px-6 py-4 text-label font-medium text-text-secondary">
                Joined
              </th>
              <th className="text-right px-6 py-4 text-label font-medium text-text-secondary">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                onClick={() => onSelect?.(user)}
                className={`border-b border-border transition-colors ${
                  selectedUser?.id === user.id ? 'bg-primary-tint' : 'hover:bg-surface-sunken'
                } ${onSelect ? 'cursor-pointer' : ''}`}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-tint flex items-center justify-center">
                      <span className="text-body font-semibold text-primary">
                        {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                      </span>
                    </div>
                    <div>
                      <p className="text-body font-medium text-text-primary">
                        {user.name || 'Unknown User'}
                      </p>
                      <p className="text-body-sm text-text-muted">{user.mobile || 'N/A'}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-body text-text-primary">{user.email || 'N/A'}</p>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 rounded-full bg-primary-tint text-primary text-body-sm font-medium">
                    {user.role || 'STUDENT'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {user.status ? (
                      <CheckCircle className="w-4 h-4 text-success" />
                    ) : (
                      <XCircle className="w-4 h-4 text-error" />
                    )}
                    <span className={`text-body-sm ${
                      user.status ? 'text-success' : 'text-error'
                    }`}>
                      {user.status ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-body text-text-secondary">{formatDate(user.createdAt)}</p>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onToggleStatus(user)}
                      className="p-2 hover:bg-surface-sunken rounded-lg transition-colors"
                      title={user.status ? 'Deactivate user' : 'Activate user'}
                    >
                      {user.status ? (
                        <XCircle className="w-4 h-4 text-error" />
                      ) : (
                        <CheckCircle className="w-4 h-4 text-success" />
                      )}
                    </button>
                    <button
                      onClick={() => onEdit(user)}
                      className="p-2 hover:bg-surface-sunken rounded-lg transition-colors"
                      title="Edit user"
                    >
                      <Edit className="w-4 h-4 text-text-secondary" />
                    </button>
                    <button
                      onClick={() => onDelete(user)}
                      className="p-2 hover:bg-surface-sunken rounded-lg transition-colors"
                      title="Delete user"
                    >
                      <Trash2 className="w-4 h-4 text-error" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserTable;