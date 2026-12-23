import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import RecommendationList from '../components/catalog/RecommendationList';
import Button from '../components/ui/Button';
import AppShell from '../layouts/AppShell';
import { catalogRequest } from '../services/catalogApi';

export default function RecommendationsPage() {
  const [query, setQuery] = useState({ page: 0, includeClosed: false, includeUnknown: false });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    catalogRequest(`/recommendations?${new URLSearchParams(query)}`, { signal: controller.signal })
      .then(setResult)
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.message);
      });
    return () => controller.abort();
  }, [query]);

  function load(changes) {
    setResult(null);
    setError('');
    setQuery((current) => ({ ...current, ...changes }));
  }

  return (
    <AppShell title="Scholarship Recommendations">
      <section className="space-y-4" aria-label="Personalized recommendations">
        <p>Based on your saved profile and the current published rules.</p>
        <fieldset className="card flex flex-wrap gap-4">
          <legend>Application windows</legend>
          <label>
            <input type="checkbox" checked={query.includeClosed}
              onChange={(event) => load({ includeClosed: event.target.checked, page: 0 })} />
            {' '}Include closed windows
          </label>
          <label>
            <input type="checkbox" checked={query.includeUnknown}
              onChange={(event) => load({ includeUnknown: event.target.checked, page: 0 })} />
            {' '}Include unknown windows
          </label>
        </fieldset>
        {error && <p role="alert">{error} <Button variant="link" onClick={() => load({})}>Retry</Button></p>}
        {!result && !error && <p role="status">Checking published scholarships…</p>}
        {result?.items.length === 0 && (
          <p>No recommendations with these filters. <Link to="/scholarships">Browse all published scholarships</Link>.</p>
        )}
        {result?.items.length > 0 && <RecommendationList items={result.items} />}
        {result && (result.page > 0 || result.totalPages > 1) && (
          <nav aria-label="Recommendation pages" className="flex items-center gap-3">
            <Button disabled={result.page === 0} onClick={() => load({ page: result.page - 1 })}>Previous</Button>
            <span>Page {result.page + 1} of {Math.max(result.totalPages, result.page + 1)}</span>
            <Button disabled={result.page + 1 >= result.totalPages}
              onClick={() => load({ page: result.page + 1 })}>Next</Button>
          </nav>
        )}
      </section>
    </AppShell>
  );
}
