import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import AppShell from '../layouts/AppShell';
import ScholarshipDetails from '../components/scholarships/ScholarshipDetails';
import { catalogRequest } from '../services/catalogApi';

export default function ScholarshipDetailsPage() {
  const { id } = useParams();
  const [state, setState] = useState(null); // { id, detail } | { id, error }
  const detail = state?.id === id ? state.detail : null;
  const error = state?.id === id ? state.error : '';

  useEffect(() => {
    const controller = new AbortController();
    catalogRequest(`/scholarships/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then((result) => setState({ id, detail: result }))
      .catch((failure) => {
        if (!controller.signal.aborted) setState({ id, error: failure.message });
      });
    return () => controller.abort();
  }, [id]);

  return (
    <AppShell title="Scholarship Details">
      {error && (
        <div className="card" role="alert">
          <p className="text-error" style={{ margin: 0 }}>{error}</p>
        </div>
      )}
      {!detail && !error && <p role="status">Loading scholarship details…</p>}
      {detail && <ScholarshipDetails key={detail.versionId} detail={detail} />}
    </AppShell>
  );
}
