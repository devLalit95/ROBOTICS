import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, Search, SlidersHorizontal, ArrowUpDown, X } from 'lucide-react';
import AppShell from '../layouts/AppShell';
import ScholarshipCard from '../components/scholarship/ScholarshipCard';
import ScholarshipFilters from '../components/scholarship/ScholarshipFilters';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import scholarshipService from '../services/scholarshipService';
import studentProfileService from '../services/studentProfileService';

/**
 * ScholarshipListingPage conforming to design.md §35.5
 */
const ScholarshipListingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const initialStatus = searchParams.get('status') || 'all';

  const [scholarships, setScholarships] = useState([]);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState('deadline'); // deadline, amount, score
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    category: 'All Categories',
    educationLevel: 'All Levels',
    state: 'All States (Pan-India)',
    maxIncome: 'any',
    minPercentage: 50,
    status: initialStatus,
  });

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const [schData, profData] = await Promise.all([
          scholarshipService.getAllScholarships(),
          studentProfileService.getProfile(),
        ]);
        setScholarships(schData);
        setProfile(profData);
      } catch (e) {
        console.error('Failed to load scholarships:', e);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const handleResetFilters = () => {
    setFilters({
      category: 'All Categories',
      educationLevel: 'All Levels',
      state: 'All States (Pan-India)',
      maxIncome: 'any',
      minPercentage: 50,
      status: 'all',
    });
    setSearchQuery('');
  };

  // Filter & sort logic
  const filteredScholarships = useMemo(() => {
    return scholarships.filter((s) => {
      // 1. Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = s.name.toLowerCase().includes(q);
        const matchesProvider = s.provider.toLowerCase().includes(q);
        const matchesDesc = (s.description || '').toLowerCase().includes(q);
        if (!matchesName && !matchesProvider && !matchesDesc) return false;
      }

      // 2. Status filter
      if (filters.status === 'eligible' && s.eligibilityStatus !== 'eligible') return false;
      if (filters.status === 'pending' && s.eligibilityStatus !== 'pending') return false;

      // 3. Category filter
      if (filters.category && filters.category !== 'All Categories') {
        const cat = s.eligibleCategories || s.category || '';
        if (!cat.toLowerCase().includes(filters.category.toLowerCase().split('/')[0].trim())) {
          return false;
        }
      }

      // 4. Education level filter
      if (filters.educationLevel && filters.educationLevel !== 'All Levels') {
        const lvl = s.educationLevel || '';
        if (!lvl.toLowerCase().includes(filters.educationLevel.toLowerCase().split('(')[0].trim())) {
          return false;
        }
      }

      // 5. State filter
      if (filters.state && filters.state !== 'All States (Pan-India)') {
        const st = s.state || '';
        if (!st.toLowerCase().includes(filters.state.toLowerCase())) {
          return false;
        }
      }

      // 6. Max Income filter
      if (filters.maxIncome !== 'any') {
        const limit = Number(filters.maxIncome);
        if (s.maximumIncome && s.maximumIncome < limit) {
          // If scholarship requires income <= limit
        }
      }

      return true;
    });
  }, [scholarships, searchQuery, filters]);

  // Sort
  const sortedScholarships = useMemo(() => {
    return [...filteredScholarships].sort((a, b) => {
      if (sortBy === 'deadline') {
        return new Date(a.deadline || '2026-12-31') - new Date(b.deadline || '2026-12-31');
      }
      if (sortBy === 'amount') {
        return (b.maximumIncome || 0) - (a.maximumIncome || 0);
      }
      if (sortBy === 'score') {
        return (a.minimumPercentage || 0) - (b.minimumPercentage || 0);
      }
      return 0;
    });
  }, [filteredScholarships, sortBy]);

  return (
    <AppShell title="Scholarship Directory">
      {/* Top Search & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-h2 font-semibold text-primary">Browse Scholarships</h2>
          <p className="text-body-sm text-secondary">
            Discover government and institutional schemes matching your eligibility profile
          </p>
        </div>

        {/* Sort and Mobile Filter trigger */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="medium"
            className="show-mobile"
            onClick={() => setIsMobileFiltersOpen(true)}
            icon={SlidersHorizontal}
            style={{ display: 'none' }}
          >
            Filters
          </Button>

          <div className="flex items-center gap-2">
            <span className="text-caption text-muted flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
            </span>
            <select
              className="select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ width: '180px', height: '36px' }}
            >
              <option value="deadline">Nearest Deadline</option>
              <option value="amount">Award Amount</option>
              <option value="score">Min Score Required</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout (§35.5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Filter Rail (4 cols desktop, collapsible on mobile) */}
        <div className="hidden-mobile" style={{ gridColumn: 'span 4 / span 4' }}>
          <div className="sticky" style={{ top: '88px' }}>
            <ScholarshipFilters
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
              totalResults={sortedScholarships.length}
            />
          </div>
        </div>

        {/* Mobile Filter Drawer */}
        {isMobileFiltersOpen && (
          <div className="modal-backdrop" onClick={() => setIsMobileFiltersOpen(false)}>
            <div
              className="modal-content"
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: '400px' }}
            >
              <ScholarshipFilters
                filters={filters}
                onChange={setFilters}
                onReset={handleResetFilters}
                totalResults={sortedScholarships.length}
                isMobileDrawer={true}
                onCloseMobile={() => setIsMobileFiltersOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Right Scholarship Grid (8 cols) */}
        <div style={{ gridColumn: 'span 8 / span 8' }}>
          {/* Active Search & Filter chips summary */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <div style={{ position: 'relative', flex: '1 1 260px' }}>
              <Search
                className="w-4 h-4 text-muted"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="search"
                className="input"
                style={{ paddingLeft: '36px', height: '38px' }}
                placeholder="Search scheme name, provider, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer' }}
                >
                  <X className="w-3.5 h-3.5 text-muted" />
                </button>
              )}
            </div>

            {filters.category !== 'All Categories' && (
              <span className="status-badge status-badge--info">
                Category: {filters.category}
              </span>
            )}
            {filters.status !== 'all' && (
              <span className="status-badge status-badge--success">
                Status: {filters.status}
              </span>
            )}
          </div>

          {/* Cards Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="card p-6" style={{ height: '240px' }}>
                  <div className="skeleton mb-3" style={{ height: '20px', width: '60%' }} />
                  <div className="skeleton mb-4" style={{ height: '32px', width: '90%' }} />
                  <div className="skeleton mb-2" style={{ height: '60px', width: '100%' }} />
                  <div className="skeleton" style={{ height: '36px', width: '40%' }} />
                </div>
              ))}
            </div>
          ) : sortedScholarships.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {sortedScholarships.map((s) => (
                <ScholarshipCard
                  key={s.id}
                  scholarship={s}
                  isSaved={false}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={BookOpen}
              title="No scholarships match your filters"
              description="Try adjusting your reservation category, state domicile, or minimum percentage filters."
              actionLabel="Clear All Filters"
              onAction={handleResetFilters}
            />
          )}
        </div>
      </div>
    </AppShell>
  );
};

export default ScholarshipListingPage;
