import { useState, useEffect, useCallback } from 'react';
import { Shield, AlertCircle } from 'lucide-react';
import AppShell from '../layouts/AppShell';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import UserProfileCard from '../components/user/UserProfileCard';
import UserTable from '../components/user/UserTable';
import UserFilters from '../components/user/UserFilters';
import userService from '../services/userService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const EMPTY_FILTERS = { search: '', role: '', status: '' };

const UserManagementPage = () => {
  const { user: currentUser } = useAuth();
  const { addToast } = useToast();

  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [selectedId, setSelectedId] = useState(null);
  const selectedUser = users.find((user) => user.id === selectedId);

  // Edit modal state
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', mobile: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [changingStatus, setChangingStatus] = useState(false);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await userService.getAllUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (failure) {
      setError(failure.response?.data?.message || 'Failed to load users. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchUsers, 0);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const filteredUsers = users.filter((user) => {
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!user.name?.toLowerCase().includes(q) && !user.email?.toLowerCase().includes(q)) return false;
    }
    if (filters.role && user.role !== filters.role) return false;
    if (filters.status !== '' && user.status !== (filters.status === 'true')) return false;
    return true;
  });

  const isSelf = (user) => user && currentUser && user.email === currentUser.email;

  const handleToggleStatus = async (user) => {
    if (isSelf(user)) {
      addToast({ type: 'warning', title: 'Not allowed', message: 'You cannot deactivate your own account.' });
      return;
    }
    const newStatus = !user.status;
    if (!newStatus && !window.confirm(`Deactivate ${user.name || user.email}?`)) return;
    setChangingStatus(true);
    try {
      await userService.updateUserStatus(user.id, newStatus);
      addToast({
        type: 'success',
        title: newStatus ? 'User Activated' : 'User Deactivated',
        message: `${user.name || user.email} is now ${newStatus ? 'active' : 'inactive'}.`,
      });
      await fetchUsers();
    } catch (failure) {
      addToast({ type: 'error', title: 'Update Failed', message: failure.response?.data?.message || 'Could not update user status.' });
    } finally {
      setChangingStatus(false);
    }
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setEditForm({ name: user.name || '', mobile: user.mobile || '' });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingUser || isSaving) return;
    setIsSaving(true);
    try {
      await userService.updateUser(editingUser.id, {
        name: editForm.name.trim(),
        ...(editForm.mobile.trim() ? { mobile: editForm.mobile.trim() } : {}),
      });
      addToast({ type: 'success', title: 'User Updated', message: `${editForm.name || editingUser.email} was updated.` });
      setEditingUser(null);
      await fetchUsers();
    } catch (failure) {
      addToast({ type: 'error', title: 'Update Failed', message: failure.response?.data?.message || 'Could not update user.' });
    } finally {
      setIsSaving(false);
    }
  };

  if (error && users.length === 0 && !isLoading) {
    return (
      <AppShell title="User Management">
        <div className="card max-w-md mx-auto text-center py-8">
          <AlertCircle className="w-12 h-12 text-error mx-auto mb-4" />
          <h2 className="text-h2 font-semibold text-text-primary mb-2">Could not load users</h2>
          <p className="text-body text-text-secondary mb-6">{error}</p>
          <Button variant="primary" onClick={fetchUsers}>Retry</Button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="User Management">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-h1 font-semibold text-text-primary mb-1">User Management</h1>
          <p className="text-body text-text-secondary">
            Manage user accounts and activation status ({users.length} total)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <UserFilters
            filters={filters}
            onFilterChange={setFilters}
            onReset={() => setFilters(EMPTY_FILTERS)}
          />

          {error && <p role="alert" className="text-error mb-3">{error}</p>}

          <UserTable
            users={filteredUsers}
            isLoading={isLoading}
            onEdit={openEdit}
            onToggleStatus={handleToggleStatus}
            onSelect={(user) => setSelectedId(user.id)}
            statusDisabled={(user) => changingStatus || isSelf(user)}
            selectedUser={selectedUser}
          />
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-6">
            <h3 className="text-h4 font-semibold text-text-primary mb-4">Selected User</h3>
            {selectedUser ? (
              <UserProfileCard
                user={selectedUser}
                onEdit={() => openEdit(selectedUser)}
              />
            ) : (
              <div className="card text-center py-8">
                <Shield className="w-12 h-12 text-text-muted mx-auto mb-4" />
                <p className="text-body text-text-muted mb-2">No user selected</p>
                <p className="text-body-sm text-text-secondary">
                  Select a user from the table to view details
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit user modal — name & mobile are the only admin-editable fields */}
      <Modal
        isOpen={Boolean(editingUser)}
        onClose={() => { if (!isSaving) setEditingUser(null); }}
        title="Edit User"
        subtitle={editingUser?.email}
        size="small"
        footer={
          <>
            <Button variant="outline" disabled={isSaving} onClick={() => setEditingUser(null)}>Cancel</Button>
            <Button variant="primary" loading={isSaving} type="submit" form="edit-user-form">Save Changes</Button>
          </>
        }
      >
        <form id="edit-user-form" onSubmit={handleSaveEdit} className="space-y-4">
          <Input
            name="edit-user-name" label="Full Name" minLength={2} maxLength={100}
            value={editForm.name}
            onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
            required
          />
          <Input
            name="edit-user-mobile" label="Mobile Number" type="tel" minLength={10} maxLength={15}
            value={editForm.mobile}
            onChange={(e) => setEditForm((prev) => ({ ...prev, mobile: e.target.value }))}
          />
          <p className="text-caption text-muted">
            Email, role, and password cannot be changed here.
          </p>
        </form>
      </Modal>
    </AppShell>
  );
};

export default UserManagementPage;
