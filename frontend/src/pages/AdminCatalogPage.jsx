import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppShell from '../layouts/AppShell';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import CatalogVersionEditor from '../components/catalog/CatalogVersionEditor';
import { catalogRequest } from '../services/catalogApi';

const statuses = ['DRAFT', 'PUBLISHED', 'SUPERSEDED', 'ARCHIVED'];

export default function AdminCatalogPage() {
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';
  const [filters, setFilters] = useState({ q: urlQuery, status: '' });
  const [query, setQuery] = useState({ q: urlQuery, status: '', page: 0 });
  const [catalog, setCatalog] = useState(null);
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (active) return undefined;
    const controller = new AbortController();
    const params = new URLSearchParams({ q: query.q, page: query.page });
    if (query.status) params.set('status', query.status);
    catalogRequest(`/admin/scholarships?${params}`, { signal: controller.signal })
      .then(setCatalog)
      .catch((failure) => { if (!controller.signal.aborted) setError(failure.message); });
    catalogRequest('/admin/overview', { signal: controller.signal })
      .then(setOverview)
      .catch(() => {});
    return () => controller.abort();
  }, [active, query]);

  // Keep the catalog in sync when the topbar search navigates with ?q=
  // (adjust-state-during-render pattern — avoids an extra effect cycle)
  const [lastUrlQuery, setLastUrlQuery] = useState(urlQuery);
  if (lastUrlQuery !== urlQuery) {
    setLastUrlQuery(urlQuery);
    setFilters((current) => ({ ...current, q: urlQuery }));
    setQuery((current) => (current.q === urlQuery ? current : { ...current, q: urlQuery, page: 0 }));
  }

  function search(page, criteria) {
    setCatalog(null);
    setError('');
    setQuery({ ...criteria, page });
  }

  function closeEditor() {
    setCatalog(null);
    setError('');
    setActive(null);
  }

  return (
    <AppShell title="Manage Scholarships">
      {active ? (
        <CatalogVersionEditor initial={active.version} onBack={closeEditor} />
      ) : (
        <section className="space-y-4" aria-label="Scholarship versions">
          {overview && (
            <section className="card space-y-3" aria-label="Platform overview">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div><strong>{overview.publishedVersions}</strong> Published</div>
                <div><strong>{overview.draftVersions}</strong> Drafts</div>
                <div><strong>{overview.failedDocuments}</strong> Failed indexes</div>
                <div><strong>{overview.studentCount}</strong> Students</div>
                <div><strong>{overview.applicationDraftCount}</strong> App drafts</div>
              </div>
              {overview.ingestionErrors?.length > 0 && (
                <div role="alert" className="text-caption">
                  <strong>Recent ingestion errors:</strong>{' '}
                  {overview.ingestionErrors.map((e) => `${e.displayName} (${e.indexError || 'Failed'})`).join('; ')}
                </div>
              )}
              {overview.recentAuditEvents?.length > 0 && (
                <details>
                  <summary className="text-caption cursor-pointer">
                    Recent audit events ({overview.recentAuditEvents.length})
                  </summary>
                  <ul className="mt-2 space-y-1 text-caption">
                    {overview.recentAuditEvents.slice(0, 10).map((evt) => (
                      <li key={evt.id}>
                        <code>{evt.action}</code> · {evt.status}
                        {evt.actorEmail ? ` · ${evt.actorEmail}` : ''}
                        {evt.detail ? ` — ${evt.detail}` : ''}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
          )}
          <form className="card space-y-4" onSubmit={(event) => { event.preventDefault(); search(0, filters); }}>
            <Input type="search" name="catalog-search" label="Search versions" maxLength={200} value={filters.q}
              onChange={(event) => setFilters({ ...filters, q: event.target.value })} />
            <Select name="catalog-status" label="Version status" placeholder="All statuses" value={filters.status}
              onChange={(event) => setFilters({ ...filters, status: event.target.value })} options={statuses} />
            <Button type="submit">Search</Button>
          </form>

          {error && <p role="alert">{error}</p>}
          {!catalog && !error && <p role="status">Loading scholarship versions…</p>}
          {catalog && <Button onClick={() => setActive({ version: null })}>New scholarship</Button>}
          {catalog?.items.length === 0 && <p>No versions found on this page.</p>}
          {catalog?.items.length > 0 && (
            <ul className="space-y-4">
              {catalog.items.map((version) => (
                <li className="card" key={version.id}>
                  <Button variant="link" onClick={() => setActive({ version })}>{version.draft.title}</Button>
                  <p>{version.draft.provider} · {version.draft.academicYear} · Revision {version.revision} · {version.status}</p>
                  {version.draft.provenance === 'DEMO' && <strong>Demo policy</strong>}
                </li>
              ))}
            </ul>
          )}
          {catalog && (catalog.page > 0 || catalog.totalPages > 1) && (
            <nav aria-label="Version pages" className="flex items-center gap-3">
              <Button disabled={catalog.page === 0} onClick={() => search(catalog.page - 1, query)}>Previous</Button>
              <span>{`Page ${catalog.page + 1} of ${Math.max(catalog.totalPages, catalog.page + 1)}`}</span>
              <Button disabled={catalog.page + 1 >= catalog.totalPages} onClick={() => search(catalog.page + 1, query)}>Next</Button>
            </nav>
          )}
        </section>
      )}
    </AppShell>
  );
}
