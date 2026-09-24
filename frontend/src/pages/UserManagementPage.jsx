import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Plus, AlertCircle } from 'lucide-react';
import UserProfileCard from '../components/user/UserProfileCard';
import UserTable from '../components/user/UserTable';
import UserFilters from '../components/user/UserFilters';
import Button from '../components/ui/Button';
import authService from '../services/authService';
import userService from '../services/userService';

const UserManagementPage = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    status: ''
  });
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate('/login');
      return;
    }

    const currentUser = authService.getUserFromStorage();
    if (currentUser?.role !== 'ADMIN') {
      setError('Access denied. Admin privileges required.');
      setIsLoading(false);
      return;
    }

    fetchUsers();
  }, [navigate]);

  useEffect(() => {
    applyFilters();
  }, [users, filters]);

  const fetchUsers = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const data = await userService.getAllUsers();
      setUsers(data);
      setFilteredUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to load users. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...users];

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(user => 
        user.name?.toLowerCase().includes(searchLower) ||
        user.email?.toLowerCase().includes(searchLower)
      );
    }

    if (filters.role) {
      filtered = filtered.filter(user => user.role === filters.role);
    }

    if (filters.status !== '') {
      filtered = filtered.filter(user => user.status === (filters.status === 'true'));
    }

    setFilteredUsers(filtered);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleResetFilters = () => {
    setFilters({ search: '', role: '', status: '' });
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    // In a real implementation, this would open an edit modal
    console.log('Edit user:', user);
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Are you sure you want to delete ${user.name}?`)) {
      return;
    }

    try {
      await userService.deleteUser(user.id);
      // Refresh the user list
      await fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      setError('Failed to delete user. Please try again.');
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      const newStatus = !user.status;
      await userService.updateUserStatus(user.id, newStatus);
      // Refresh the user list
      await fetchUsers();
    } catch (error) {
      console.error('Error updating user status:', error);
      setError('Failed to update user status. Please try again.');
    }
  };

  if (error && !isLoading) {
    return (
      <div className="container mx-auto p-8">
        <div className="card max-w-md mx-auto text-center py-8">
          <AlertCircle className="w-12 h-12 text-error mx-auto mb-4" />
          <h2 className="text-h2 font-semibold text-text-primary mb-2">Access Denied</h2>
          <p className="text-body text-text-secondary mb-6">{error}</p>
          <Button
            variant="primary"
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-h1 font-semibold text-text-primary mb-2">User Management</h1>
          <p className="text-body text-text-secondary">
            Manage user accounts, roles, and permissions
          </p>
        </div>
        <Button variant="primary" className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add User
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <UserFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={handleResetFilters}
          />
          
          <UserTable
            users={filteredUsers}
            isLoading={isLoading}
            onEdit={handleEditUser}
            onDelete={handleDeleteUser}
            onToggleStatus={handleToggleStatus}
          />
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-6">
            <h3 className="text-h4 font-semibold text-text-primary mb-4">Selected User</h3>
            {selectedUser ? (
              <UserProfileCard
                user={selectedUser}
                onEdit={() => handleEditUser(selectedUser)}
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
    </div>
  );
};

export default UserManagementPage;