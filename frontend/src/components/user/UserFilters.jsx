import { Search, X } from 'lucide-react';
import Input from '../ui/Input';

const selectClass =
  'h-10 px-3 border border-border rounded-sm bg-surface text-text-primary text-body focus:border-primary focus:outline-none';

const UserFilters = ({ filters, onFilterChange, onReset, resultCount }) => {
  const hasActiveFilters = filters.search || filters.role || filters.status;

  return (
    <div className="card card--compact mb-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[200px]">
          <Input
            id="search"
            name="search"
            type="text"
            aria-label="Search users"
            placeholder="Search by name or email..."
            value={filters.search || ''}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
            leftIcon={Search}
          />
        </div>

        <select
          aria-label="Filter by role"
          value={filters.role || ''}
          onChange={(e) => onFilterChange({ ...filters, role: e.target.value })}
          className={`${selectClass} w-32`}
        >
          <option value="">All roles</option>
          <option value="STUDENT">Student</option>
          <option value="ADMIN">Admin</option>
        </select>

        <select
          aria-label="Filter by status"
          value={filters.status || ''}
          onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
          className={`${selectClass} w-32`}
        >
          <option value="">All statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 text-text-link hover:underline text-body-sm whitespace-nowrap"
          >
            <X className="w-4 h-4" />
            Clear
          </button>
        )}

        <span className="text-body-sm text-text-muted whitespace-nowrap ml-auto">
          {resultCount ?? 0} user{(resultCount ?? 0) === 1 ? '' : 's'}
        </span>
      </div>
    </div>
  );
};

export default UserFilters;
