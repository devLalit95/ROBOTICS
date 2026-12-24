import { Search, SlidersHorizontal } from 'lucide-react';
import { AVAILABILITY_META, CATEGORY_LABELS, LEVEL_LABELS, PROVIDER_TYPE_LABELS } from './labels';

const selectStyle = {
  height: '36px',
  padding: '0 28px 0 10px',
  fontSize: 'var(--font-size-body-sm, 0.8125rem)',
  borderRadius: 'var(--radius-sm, 4px)',
  border: '1px solid var(--color-border)',
  background: 'var(--color-surface)',
  color: 'var(--color-text-primary)',
};

/**
 * Compact search + filter toolbar for the scholarship catalog.
 * Filters are applied client-side to the loaded page of results.
 */
export default function ScholarshipFilters({ q, onQ, onSearch, filters, onFilters }) {
  const set = (key, value) => onFilters({ ...filters, [key]: value });

  return (
    <div
      className="card"
      style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-3, 12px)' }}
      role="search"
    >
      <form
        onSubmit={(event) => { event.preventDefault(); onSearch?.(); }}
        style={{ position: 'relative', flex: '1 1 220px', minWidth: 0, display: 'flex', gap: 8 }}
      >
        <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
          <Search
            className="w-4 h-4"
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }}
          />
          <input
            type="search"
            value={q}
            onChange={(event) => onQ(event.target.value)}
            placeholder="Search scholarships, providers…"
            aria-label="Search scholarships"
            style={{
              width: '100%',
              height: '36px',
              padding: '0 10px 0 32px',
              fontSize: 'var(--font-size-body-sm, 0.8125rem)',
              borderRadius: 'var(--radius-sm, 4px)',
              border: '1px solid var(--color-border)',
              background: 'var(--color-surface)',
              color: 'var(--color-text-primary)',
              outline: 'none',
            }}
          />
        </div>
        <button type="submit" className="btn btn-primary btn-sm" style={{ height: '36px' }}>Search</button>
      </form>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-text-muted)' }}>
        <SlidersHorizontal className="w-4 h-4" />
        <select aria-label="Filter by status" style={selectStyle} value={filters.availability} onChange={(e) => set('availability', e.target.value)}>
          <option value="">All statuses</option>
          {Object.entries(AVAILABILITY_META).map(([value, meta]) => (
            <option key={value} value={value}>{meta.label}</option>
          ))}
        </select>
        <select aria-label="Filter by category" style={selectStyle} value={filters.category} onChange={(e) => set('category', e.target.value)}>
          <option value="">All categories</option>
          {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <select aria-label="Filter by education level" style={selectStyle} value={filters.level} onChange={(e) => set('level', e.target.value)}>
          <option value="">All levels</option>
          {Object.entries(LEVEL_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <select aria-label="Filter by provider type" style={selectStyle} value={filters.providerType} onChange={(e) => set('providerType', e.target.value)}>
          <option value="">All providers</option>
          {Object.entries(PROVIDER_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <select aria-label="Sort scholarships" style={selectStyle} value={filters.sort} onChange={(e) => set('sort', e.target.value)}>
          <option value="relevance">Sort: Relevance</option>
          <option value="deadline-asc">Deadline: soonest</option>
          <option value="deadline-desc">Deadline: latest</option>
          <option value="title">Title A–Z</option>
        </select>
      </div>
    </div>
  );
}
