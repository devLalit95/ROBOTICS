import { Search, Filter, X } from 'lucide-react';
import Input from '../ui/Input';

const UserFilters = ({ filters, onFilterChange, onReset }) => {
  const handleSearchChange = (e) => {
    onFilterChange({ ...filters, search: e.target.value });
  };

  const handleRoleChange = (e) => {
    onFilterChange({ ...filters, role: e.target.value });
  };

  const handleStatusChange = (e) => {
    onFilterChange({ ...filters, status: e.target.value });
  };

  const hasActiveFilters = filters.search || filters.role || filters.status;

  return (
    <div className="card mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-text-secondary" />
          <h3 className="text-h4 font-semibold text-text-primary">Filters</h3>
        </div>
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="flex items-center gap-2 text-text-link hover:underline text-body-sm"
          >
            <X className="w-4 h-4" />
            Clear all
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Input
            id="search"
            name="search"
            type="text"
            label="Search users"
            placeholder="Search by name or email..."
            value={filters.search || ''}
            onChange={handleSearchChange}
            leftIcon={Search}
          />
        </div>

        <div>
          <label htmlFor="user-filter-role" className="block text-label font-medium text-text-secondary mb-2">
            Role
          </label>
          <select
            id="user-filter-role"
            value={filters.role || ''}
            onChange={handleRoleChange}
            className="w-full h-10 px-3 border border-border rounded-sm bg-surface text-text-primary focus:border-primary focus:outline-none"
          >
            <option value="">All roles</option>
            <option value="STUDENT">Student</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>

        <div>
          <label htmlFor="user-filter-status" className="block text-label font-medium text-text-secondary mb-2">
            Status
          </label>
          <select
            id="user-filter-status"
            value={filters.status || ''}
            onChange={handleStatusChange}
            className="w-full h-10 px-3 border border-border rounded-sm bg-surface text-text-primary focus:border-primary focus:outline-none"
          >
            <option value="">All status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default UserFilters;