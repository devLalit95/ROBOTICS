import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../layouts/AppShell';
import Button from '../components/ui/Button';
import { catalogRequest } from '../services/catalogApi';

export default function SavedScholarshipsPage() {
  const [page, setPage] = useState(0);
  const [refresh, setRefresh] = useState(0);
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [removeError, setRemoveError] = useState('');
  const [removing, setRemoving] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    catalogRequest(`/saved?page=${page}`, { signal: controller.signal })
      .then(setData)
      .catch((error) => {
        if (!controller.signal.aborted) setLoadError(error.message);
      });
    return () => controller.abort();
  }, [page, refresh]);

  function loadPage(next) {
    setData(null);
    setLoadError('');
    setRemoveError('');
    if (next === page) setRefresh((current) => current + 1);
    else setPage(next);
  }

  async function remove(item) {
    setRemoving(item.scholarshipId);
    setRemoveError('');
    try {
      await catalogRequest(`/saved/${item.scholarshipId}`, { method: 'DELETE' });
      loadPage(data.items.length === 1 && page > 0 ? page - 1 : page);
    } catch (error) {
      setRemoveError(error.message);
    } finally {
      setRemoving(null);
    }
  }

  return (
    <AppShell title="Saved Scholarships">
      <p><Link to="/scholarships">Browse scholarships</Link></p>
      {loadError && <p role="alert">{loadError} <Button variant="link" onClick={() => loadPage(page)}>Retry</Button></p>}
      {removeError && <p role="alert">{removeError}</p>}
      {!data && !loadError && <p role="status">Loading saved scholarships…</p>}
      {data?.totalElements === 0 && <p>You haven’t saved any scholarships yet.</p>}
      {data?.items.length > 0 && (
        <ul className="space-y-4">
          {data.items.map((item) => (
            <li key={item.scholarshipId} className="card">
              <h2>{item.currentVersionId ?
                <Link to={`/scholarships?id=${item.scholarshipId}`}>{item.title}</Link> : item.title}</h2>
              <p>{item.provider} · {item.academicYear}</p>
              {item.provenance === 'DEMO' && <p><strong>Demo policy</strong></p>}
              {item.status === 'UPDATED' && <p>A newer policy version is available.</p>}
              {item.status === 'ARCHIVED' && <p>Archived. This policy is no longer listed.</p>}
              {item.availability && (
                <p>Application window: {item.availability.toLowerCase()}{item.deadline && ` · Deadline ${item.deadline}`}</p>
              )}
              <Button variant="outline" loading={removing === item.scholarshipId} disabled={Boolean(removing)}
                onClick={() => remove(item)}>Remove bookmark</Button>
            </li>
          ))}
        </ul>
      )}
      {data && (page > 0 || data.totalPages > 1) && (
        <nav aria-label="Saved scholarships pages" className="flex items-center gap-3">
          <Button disabled={page === 0 || Boolean(removing)} onClick={() => loadPage(page - 1)}>Previous</Button>
          <span>Page {page + 1} of {Math.max(page + 1, data.totalPages)}</span>
          <Button disabled={page + 1 >= data.totalPages || Boolean(removing)} onClick={() => loadPage(page + 1)}>Next</Button>
        </nav>
      )}
    </AppShell>
  );
}
