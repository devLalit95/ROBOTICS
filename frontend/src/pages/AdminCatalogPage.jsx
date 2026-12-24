import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Archive, BadgeCheck, ChevronDown, ChevronRight, FileWarning, Layers, PenLine,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import StatusBadge from '../components/ui/StatusBadge';
import CatalogVersionEditor from '../components/catalog/CatalogVersionEditor';
import { catalogRequest } from '../services/catalogApi';

const statuses = ['DRAFT', 'PUBLISHED', 'SUPERSEDED', 'ARCHIVED'];
const PAGE_SIZE = 8;

const STATUS_BADGE = {
  DRAFT: { status: 'pending', label: 'Draft' },
  PUBLISHED: { status: 'active', label: 'Published' },
  SUPERSEDED: { status: 'info', label: 'Superseded' },
  ARCHIVED: { status: 'info', label: 'Archived' },
};

const INDEX_BADGE = {
  INDEXED: { status: 'active', label: 'Indexed' },
  PROCESSING: { status: 'pending', label: 'Indexing…' },
  PENDING: { status: 'pending', label: 'Index pending' },
  FAILED: { status: 'error', label: 'Index failed' },
};

function worstIndexStatus(documents) {
  if (!documents?.length) return null;
  const rank = { FAILED: 0, PROCESSING: 1, PENDING: 2, INDEXED: 3 };
  return documents.reduce((worst, doc) =>
    (rank[doc.indexStatus] ?? 4) < (rank[worst?.indexStatus] ?? 4) ? doc : worst, documents[0]).indexStatus;
}

function groupVersions(items) {
  const groups = new Map();
  for (const version of items) {
    if (!groups.has(version.scholarshipId)) {
      groups.set(version.scholarshipId, {
        scholarshipId: version.scholarshipId,
        slug: version.slug,
        versions: [],
      });
    }
    groups.get(version.scholarshipId).versions.push(version);
  }
  return [...groups.values()].map((group) => {
    const versions = [...group.versions].sort((a, b) => b.revision - a.revision);
    const published = versions.find((v) => v.status === 'PUBLISHED');
    const draft = versions.find((v) => v.status === 'DRAFT');
    const primary = published || draft || versions[0];
    return { ...group, versions, primary, draft };
  }).sort((a, b) => (a.primary.draft.title || '').localeCompare(b.primary.draft.title || ''));
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function AdminCatalogPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const urlQuery = searchParams.get('q') || '';
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);
  const [catalog, setCatalog] = useState(null);
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');
  const [active, setActive] = useState(null);
  const [expanded, setExpanded] = useState(() => new Set());
  const [indexStatus, setIndexStatus] = useState({});

  useEffect(() => {
    if (active) return undefined;
    const controller = new AbortController();
    const items = [];
    let pageNum = 0;
    const fetchPage = async () => {
      for (;;) {
        const params = new URLSearchParams({ q: urlQuery, page: String(pageNum), size: '50' });
        const result = await catalogRequest(`/admin/scholarships?${params}`, { signal: controller.signal });
        items.push(...(result.items || []));
        pageNum += 1;
        if (pageNum >= (result.totalPages || 1) || !(result.items || []).length) break;
      }
      return { items };
    };
    fetchPage()
      .then(setCatalog)
      .catch((failure) => { if (!controller.signal.aborted) setError(failure.message); });
    catalogRequest('/admin/overview', { signal: controller.signal })
      .then(setOverview)
      .catch(() => {});
    return () => controller.abort();
  }, [active, urlQuery]);

  const allGroups = useMemo(() => groupVersions(catalog?.items || []), [catalog]);
  const groups = useMemo(() => {
    if (!statusFilter) return allGroups;
    return allGroups.filter((group) => group.versions.some((v) => v.status === statusFilter));
  }, [allGroups, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(groups.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visible = groups.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  // Fetch guideline index status for the primary version of each visible row.
  useEffect(() => {
    if (active) return undefined;
    const missing = visible
      .map((group) => group.primary.id)
      .filter((id) => !(id in indexStatus));
    if (!missing.length) return undefined;
    let cancelled = false;
    Promise.all(missing.map((id) =>
      catalogRequest(`/admin/versions/${id}/documents`)
        .then((docs) => [id, worstIndexStatus(docs)])
        .catch(() => [id, 'UNKNOWN'])))
      .then((entries) => {
        if (cancelled) return;
        setIndexStatus((current) => ({ ...current, ...Object.fromEntries(entries) }));
      });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible.map((g) => g.primary.id).join(','), active]);

  function closeEditor() {
    setCatalog(null);
    setError('');
    setActive(null);
    setIndexStatus({});
  }

  function clearFilters() {
    setStatusFilter('');
    setPage(0);
    if (urlQuery) navigate('/admin/scholarships');
  }

  const hasFilters = Boolean(statusFilter || urlQuery);
  const counts = useMemo(() => {
    const items = catalog?.items || [];
    return {
      scholarships: allGroups.length,
      published: items.filter((v) => v.status === 'PUBLISHED').length,
      drafts: items.filter((v) => v.status === 'DRAFT').length,
      superseded: items.filter((v) => v.status === 'SUPERSEDED' || v.status === 'ARCHIVED').length,
      failed: overview?.failedDocuments ?? 0,
    };
  }, [catalog, allGroups.length, overview]);

  const stats = [
    { icon: Layers, label: 'Scholarships', value: counts.scholarships },
    { icon: BadgeCheck, label: 'Published', value: counts.published },
    { icon: PenLine, label: 'Drafts', value: counts.drafts },
    { icon: Archive, label: 'Superseded', value: counts.superseded },
    { icon: FileWarning, label: 'Failed indexes', value: counts.failed },
  ];

  return (
    <AppShell title="Manage Scholarships">
      {active ? (
        <CatalogVersionEditor initial={active.version} onBack={closeEditor} />
      ) : (
        <section className="space-y-3" aria-label="Scholarship catalog">
          <div className="card card--compact">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {stats.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-text-muted" aria-hidden="true" />
                  <span className="text-body font-semibold text-text-primary">{value}</span>
                  <span className="text-body-sm text-text-secondary">{label}</span>
                </div>
              ))}
            </div>
            {overview?.ingestionErrors?.length > 0 && (
              <p role="alert" className="text-caption text-error mt-2">
                Indexing errors: {overview.ingestionErrors.map((e) => `${e.displayName} (${e.indexError || 'failed'})`).join('; ')}
              </p>
            )}
          </div>

          <div className="card card--compact">
            <div className="flex flex-wrap items-center gap-3">
              <Select
                name="catalog-status"
                aria-label="Filter by status"
                placeholder="All statuses"
                value={statusFilter}
                onChange={(event) => { setStatusFilter(event.target.value); setPage(0); }}
                options={statuses}
                className="w-44"
              />
              {hasFilters && (
                <Button variant="link" onClick={clearFilters}>Clear filters</Button>
              )}
              {urlQuery && (
                <span className="text-body-sm text-text-secondary truncate">
                  Results for “{urlQuery}”
                </span>
              )}
              <Button className="ml-auto" onClick={() => setActive({ version: null })}>
                New scholarship
              </Button>
            </div>
          </div>

          {error && <p role="alert">{error}</p>}
          {!catalog && !error && <p role="status">Loading scholarships…</p>}
          {catalog && groups.length === 0 && (
            <div className="card text-center py-10">
              <p className="text-body text-text-muted">No scholarships found.</p>
              {hasFilters && <Button variant="link" onClick={clearFilters}>Clear filters</Button>}
            </div>
          )}

          {catalog && groups.length > 0 && (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left px-4 py-3 text-label font-medium text-text-secondary">Scholarship</th>
                      <th className="text-left px-4 py-3 text-label font-medium text-text-secondary whitespace-nowrap">Status</th>
                      <th className="text-left px-4 py-3 text-label font-medium text-text-secondary whitespace-nowrap">Indexing</th>
                      <th className="text-left px-4 py-3 text-label font-medium text-text-secondary whitespace-nowrap">Updated</th>
                      <th className="text-right px-4 py-3 text-label font-medium text-text-secondary whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((group) => {
                      const primary = group.primary;
                      const badge = STATUS_BADGE[primary.status] || { status: 'info', label: primary.status };
                      const idx = indexStatus[primary.id];
                      const isOpen = expanded.has(group.scholarshipId);
                      return [
                        <tr
                          key={group.scholarshipId}
                          className="border-b border-border hover:bg-surface-sunken transition-colors"
                        >
                          <td className="px-4 py-3">
                            <Button
                              variant="link"
                              className="text-left"
                              onClick={() => setActive({ version: primary })}
            >
                              <span className="block text-body font-medium text-text-primary">
                                {primary.draft.title}
                                {primary.draft.provenance === 'DEMO' && (
                                  <span className="ml-2 text-caption text-text-muted">demo</span>
                                )}
                              </span>
                              <span className="block text-body-sm text-text-muted whitespace-nowrap">
                                {primary.draft.provider} · {primary.draft.academicYear} ·{' '}
                                {group.versions.length} revision{group.versions.length === 1 ? '' : 's'}
                              </span>
                            </Button>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <StatusBadge status={badge.status} label={badge.label} />
                            {group.draft && primary.status !== 'DRAFT' && (
                              <span className="ml-1.5 text-caption text-warning">+draft</span>
                            )}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {idx && INDEX_BADGE[idx] ? (
                              <StatusBadge status={INDEX_BADGE[idx].status} label={INDEX_BADGE[idx].label} />
                            ) : idx === 'UNKNOWN' ? (
                              <span className="text-body-sm text-text-muted">—</span>
                            ) : (
                              <span className="text-body-sm text-text-muted">…</span>
                            )}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="text-body-sm text-text-secondary">
                              {formatDate(primary.publishedAt || primary.draft.deadline)}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1">
                              {group.draft && (
                                <Button
                                  variant="link"
                                  onClick={() => setActive({ version: group.draft })}
                                >
                                  Edit draft
                                </Button>
                              )}
                              <Button variant="link" onClick={() => setActive({ version: primary })}>
                                Details
                              </Button>
                              {group.versions.length > 1 && (
                                <Button
                                  variant="icon"
                                  aria-label={isOpen ? 'Hide versions' : 'Show versions'}
                                  onClick={() => setExpanded((current) => {
                                    const next = new Set(current);
                                    if (next.has(group.scholarshipId)) next.delete(group.scholarshipId);
                                    else next.add(group.scholarshipId);
                                    return next;
                                  })}
                                >
                                  {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>,
                        isOpen && (
                          <tr key={`${group.scholarshipId}-versions`} className="bg-surface-sunken">
                            <td colSpan={5} className="px-4 py-2">
                              <ul className="divide-y divide-border">
                                {group.versions.map((version) => {
                                  const vb = STATUS_BADGE[version.status] || { status: 'info', label: version.status };
                                  return (
                                    <li key={version.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-1.5">
                                      <span className="text-body-sm font-medium text-text-primary w-14">
                                        Rev {version.revision}
                                      </span>
                                      <StatusBadge status={vb.status} label={vb.label} />
                                      <span className="text-body-sm text-text-muted">
                                        {version.status === 'PUBLISHED' ? `published ${formatDate(version.publishedAt)}` : formatDate(version.publishedAt)}
                                      </span>
                                      <Button
                                        variant="link"
                                        className="ml-auto"
                                        onClick={() => setActive({ version })}
                                      >
                                        {version.status === 'DRAFT' ? 'Edit draft' : 'View'}
                                      </Button>
                                    </li>
                                  );
                                })}
                              </ul>
                            </td>
                          </tr>
                        ),
                      ];
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {catalog && totalPages > 1 && (
            <nav aria-label="Scholarship pages" className="flex items-center justify-center gap-3">
              <Button variant="outline" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>Previous</Button>
              <span className="text-body-sm text-text-secondary">
                Page {safePage + 1} of {totalPages} · {groups.length} scholarships
              </span>
              <Button variant="outline" disabled={safePage + 1 >= totalPages} onClick={() => setPage(safePage + 1)}>Next</Button>
            </nav>
          )}
        </section>
      )}
    </AppShell>
  );
}
