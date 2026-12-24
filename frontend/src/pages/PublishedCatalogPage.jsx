import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppShell from '../layouts/AppShell';
import Button from '../components/ui/Button';
import ScholarshipCard from '../components/scholarships/ScholarshipCard';
import ScholarshipFilters from '../components/scholarships/ScholarshipFilters';
import { catalogRequest } from '../services/catalogApi';

const SCROLL_KEY = 'catalog-scroll-y';
const EMPTY_FILTERS = { availability: '', category: '', level: '', providerType: '', sort: 'relevance' };

function applyFilters(items, filters) {
  let result = items;
  if (filters.availability) result = result.filter((item) => item.availability === filters.availability);
  if (filters.category) result = result.filter((item) => (item.categories ?? []).includes(filters.category));
  if (filters.level) result = result.filter((item) => (item.educationLevels ?? []).includes(filters.level));
  if (filters.providerType) result = result.filter((item) => item.providerType === filters.providerType);
  if (filters.sort === 'deadline-asc') {
    result = [...result].sort((a, b) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999'));
  } else if (filters.sort === 'deadline-desc') {
    result = [...result].sort((a, b) => (b.deadline ?? '').localeCompare(a.deadline ?? ''));
  } else if (filters.sort === 'title') {
    result = [...result].sort((a, b) => a.title.localeCompare(b.title));
  }
  return result;
}

const hasActiveFilters = (filters) =>
  Object.entries(filters).some(([key, value]) => key !== 'sort' && value !== '');

export default function PublishedCatalogPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? params.get('search') ?? '';
  const page = Math.max(0, Number.parseInt(params.get('page') ?? '0', 10) || 0);
  const filters = useMemo(() => ({
    availability: params.get('avail') ?? '',
    category: params.get('cat') ?? '',
    level: params.get('lvl') ?? '',
    providerType: params.get('prov') ?? '',
    sort: params.get('sort') ?? 'relevance',
   
  }), [params]);

  const [input, setInput] = useState(q);
  const [prevQ, setPrevQ] = useState(q);
  if (prevQ !== q) {
    setPrevQ(q);
    setInput(q);
  }
  const [list, setList] = useState(null);
  const [listError, setListError] = useState('');
  const [savedIds, setSavedIds] = useState(() => new Set());
  const [savingId, setSavingId] = useState(null);
  const restoredRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    const apiParams = new URLSearchParams({ q, page: String(page) });
    catalogRequest(`/scholarships?${apiParams}`, { signal: controller.signal })
      .then(setList)
      .catch((error) => { if (!controller.signal.aborted) setListError(error.message); });
    return () => controller.abort();
  }, [q, page]);

  useEffect(() => {
    catalogRequest('/saved?size=50')
      .then((data) => setSavedIds(new Set((data.items ?? []).map((item) => item.scholarshipId))))
      .catch(() => {});
  }, []);

  // Restore scroll position when returning from a detail page; otherwise top on new search/page.
  useEffect(() => {
    const saved = sessionStorage.getItem(SCROLL_KEY);
    if (saved !== null) {
      sessionStorage.removeItem(SCROLL_KEY);
      window.scrollTo(0, Number(saved));
      restoredRef.current = true;
    }
    return () => sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
  }, []);

  useEffect(() => {
    if (!restoredRef.current) window.scrollTo(0, 0);
    restoredRef.current = false;
  }, [q, page]);

  function updateParams(changes = {}) {
    const next = new URLSearchParams();
    const nextQ = 'q' in changes ? changes.q : q;
    const nextPage = 'page' in changes ? changes.page : page;
    const nextFilters = { ...filters, ...(changes.filters ?? {}) };
    if (nextQ) next.set('q', nextQ);
    if (nextPage > 0) next.set('page', String(nextPage));
    if (nextFilters.availability) next.set('avail', nextFilters.availability);
    if (nextFilters.category) next.set('cat', nextFilters.category);
    if (nextFilters.level) next.set('lvl', nextFilters.level);
    if (nextFilters.providerType) next.set('prov', nextFilters.providerType);
    if (nextFilters.sort && nextFilters.sort !== 'relevance') next.set('sort', nextFilters.sort);
    setParams(next);
  }

  function search(newQ) {
    setList(null);
    setListError('');
    updateParams({ q: newQ.trim(), page: 0 });
  }

  async function toggleSave(item) {
    const wasSaved = savedIds.has(item.id);
    setSavingId(item.id);
    try {
      await catalogRequest(`/saved/${item.id}`, { method: wasSaved ? 'DELETE' : 'PUT' });
      setSavedIds((current) => {
        const next = new Set(current);
        if (wasSaved) next.delete(item.id); else next.add(item.id);
        return next;
      });
    } catch {
      // Leave state unchanged; the details page surfaces save errors.
    } finally {
      setSavingId(null);
    }
  }

  const visibleItems = useMemo(
    () => (list?.items ? applyFilters(list.items, filters) : []),
    [list, filters],
  );
  const filtered = hasActiveFilters(filters);

  return (
    <AppShell title="Browse Scholarships">
      <ScholarshipFilters
        q={input}
        onQ={(value) => {
          setInput(value);
          if (!value.trim() && q) search('');
        }}
        onSearch={() => search(input)}
        filters={filters}
        onFilters={(next) => updateParams({ filters: next, page: 0 })}
      />

      {listError && <p role="alert" className="text-error">{listError}</p>}
      {!list && !listError && <p role="status">Loading scholarships…</p>}

      {list && list.items.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: 'var(--space-8, 32px)' }}>
          <p className="text-body" style={{ margin: 0 }}>No published scholarships match “{q}”.</p>
          {q && <Button variant="outline" onClick={() => search('')}>Clear search</Button>}
        </div>
      )}

      {list && list.items.length > 0 && visibleItems.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: 'var(--space-8, 32px)' }}>
          <p className="text-body" style={{ margin: 0 }}>No scholarships on this page match the selected filters.</p>
          <Button variant="outline" onClick={() => updateParams({ filters: EMPTY_FILTERS, page: 0 })}>Clear filters</Button>
        </div>
      )}

      {visibleItems.length > 0 && (
        <>
          <p className="text-body-sm text-muted" style={{ margin: 0 }}>
            {filtered
              ? `${visibleItems.length} of ${list.items.length} result${list.items.length === 1 ? '' : 's'} on this page match your filters.`
              : `${list.totalElements} scholarship${list.totalElements === 1 ? '' : 's'} found`}
            {filtered && ' · Filters apply to the current page of results.'}
          </p>
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
            {visibleItems.map((item) => (
              <ScholarshipCard
                key={item.id}
                item={item}
                saved={savedIds.has(item.id)}
                saving={savingId === item.id}
                onToggleSave={() => toggleSave(item)}
              />
            ))}
          </div>
        </>
      )}

      {list?.totalPages > 1 && (
        <nav aria-label="Catalog pages" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3, 12px)' }}>
          <Button variant="outline" disabled={page === 0} onClick={() => updateParams({ page: page - 1 })}>Previous</Button>
          <span className="text-body-sm text-secondary">Page {page + 1} of {list.totalPages}</span>
          <Button variant="outline" disabled={page + 1 >= list.totalPages} onClick={() => updateParams({ page: page + 1 })}>Next</Button>
        </nav>
      )}
    </AppShell>
  );
}
