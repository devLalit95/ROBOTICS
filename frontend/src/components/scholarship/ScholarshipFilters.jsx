import React from 'react';
import { Filter, RotateCcw, X } from 'lucide-react';
import Button from '../ui/Button';

/**
 * ScholarshipFilters component conforming to design.md §35.5
 */
const ScholarshipFilters = ({
  filters,
  onChange,
  onReset,
  totalResults = 0,
  isMobileDrawer = false,
  onCloseMobile,
}) => {
  const categories = [
    'All Categories',
    'General',
    'OBC',
    'SC',
    'ST',
    'EWS',
    'Minorities',
    'Women / Girls',
    'Disability (PwD)',
  ];

  const educationLevels = [
    'All Levels',
    'Higher Secondary (10+2)',
    'Undergraduate (UG)',
    'Postgraduate (PG / MCA)',
    'Doctoral / PhD',
    'Technical / Diploma',
  ];

  const states = [
    'All States (Pan-India)',
    'Central Government Schemes',
    'Uttar Pradesh',
    'Maharashtra',
    'Karnataka',
    'Delhi',
    'Bihar',
    'Rajasthan',
  ];

  const incomeLimits = [
    { label: 'Any Income Limit', value: 'any' },
    { label: 'Up to ₹1,50,000 / year', value: '150000' },
    { label: 'Up to ₹2,50,000 / year', value: '250000' },
    { label: 'Up to ₹4,50,000 / year', value: '450000' },
    { label: 'Up to ₹8,00,000 / year', value: '800000' },
  ];

  const eligibilityStatuses = [
    { label: 'All Scholarships', value: 'all' },
    { label: 'Potentially Eligible', value: 'eligible' },
    { label: 'Under Review / Pending', value: 'pending' },
    { label: 'Closing Soon (< 15 days)', value: 'closing_soon' },
  ];

  return (
    <div
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md, 8px)',
        padding: 'var(--space-5, 20px)',
      }}
    >
      <div className="flex items-center justify-between pb-4 mb-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
        <div className="flex items-center gap-2 font-semibold text-primary">
          <Filter className="w-4 h-4 text-brand" />
          <span>Filters</span>
          <span className="text-caption text-muted font-normal">({totalResults} found)</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="btn-link text-caption text-muted hover:text-brand flex items-center gap-1 cursor-pointer"
            title="Reset all filters"
          >
            <RotateCcw className="w-3 h-3" />
            Clear
          </button>
          {isMobileDrawer && onCloseMobile && (
            <button onClick={onCloseMobile} className="btn-icon btn-icon-sm" aria-label="Close filters">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-5">
        {/* Status / Eligibility Filter */}
        <div>
          <label className="text-label text-primary font-medium mb-2 block">
            Eligibility Status
          </label>
          <div className="space-y-1.5">
            {eligibilityStatuses.map((opt) => (
              <label
                key={opt.value}
                className="flex items-center gap-2 text-body-sm text-secondary cursor-pointer hover:text-primary py-0.5"
              >
                <input
                  type="radio"
                  name="statusFilter"
                  checked={filters.status === opt.value}
                  onChange={() => onChange({ ...filters, status: opt.value })}
                  style={{ accentColor: 'var(--color-primary)' }}
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Category Filter */}
        <div>
          <label htmlFor="filter-category" className="text-label text-primary font-medium mb-1.5 block">
            Category / Reservation
          </label>
          <select
            id="filter-category"
            className="select"
            value={filters.category || 'All Categories'}
            onChange={(e) => onChange({ ...filters, category: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Education Level Filter */}
        <div>
          <label htmlFor="filter-level" className="text-label text-primary font-medium mb-1.5 block">
            Education Level
          </label>
          <select
            id="filter-level"
            className="select"
            value={filters.educationLevel || 'All Levels'}
            onChange={(e) => onChange({ ...filters, educationLevel: e.target.value })}
          >
            {educationLevels.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        {/* State / Domicile Filter */}
        <div>
          <label htmlFor="filter-state" className="text-label text-primary font-medium mb-1.5 block">
            State / Domicile
          </label>
          <select
            id="filter-state"
            className="select"
            value={filters.state || 'All States (Pan-India)'}
            onChange={(e) => onChange({ ...filters, state: e.target.value })}
          >
            {states.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Max Family Income */}
        <div>
          <label htmlFor="filter-income" className="text-label text-primary font-medium mb-1.5 block">
            Max Annual Family Income
          </label>
          <select
            id="filter-income"
            className="select"
            value={filters.maxIncome || 'any'}
            onChange={(e) => onChange({ ...filters, maxIncome: e.target.value })}
          >
            {incomeLimits.map((inc) => (
              <option key={inc.value} value={inc.value}>{inc.label}</option>
            ))}
          </select>
        </div>

        {/* Min Percentage Slider / Input */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="filter-percentage" className="text-label text-primary font-medium">
              Min Academic Score
            </label>
            <span className="text-caption font-semibold text-brand">
              {filters.minPercentage ? `${filters.minPercentage}%` : 'Any %'}
            </span>
          </div>
          <input
            id="filter-percentage"
            type="range"
            min="50"
            max="95"
            step="5"
            value={filters.minPercentage || 50}
            onChange={(e) => onChange({ ...filters, minPercentage: Number(e.target.value) })}
            style={{ width: '100%', accentColor: 'var(--color-primary)', cursor: 'pointer' }}
          />
          <div className="flex justify-between text-caption text-muted mt-1">
            <span>50%</span>
            <span>70%</span>
            <span>90%+</span>
          </div>
        </div>

        {isMobileDrawer && (
          <Button variant="primary" size="medium" className="w-full" onClick={onCloseMobile}>
            Apply Filters
          </Button>
        )}
      </div>
    </div>
  );
};

export default ScholarshipFilters;
