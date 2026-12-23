import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import GuidelineCitation from '../components/catalog/GuidelineCitation';
import GuidelineFiles from '../components/catalog/GuidelineFiles';
import AppShell from '../layouts/AppShell';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import { catalogRequest } from '../services/catalogApi';

const applicationStatuses = [
  { value: 'PREPARING', label: 'Preparing' },
  { value: 'READY', label: 'Ready' },
  { value: 'APPLIED_EXTERNALLY', label: 'Applied externally (self-reported)' },
  { value: 'ARCHIVED', label: 'Archived' },
];

const documentOptions = [
  { value: 'NOT_SURE', label: 'Not sure' },
  { value: 'AVAILABLE', label: 'Available' },
  { value: 'MISSING', label: 'Missing' },
];

function statusLabel(status) {
  return applicationStatuses.find((option) => option.value === status)?.label;
}

function documentCount(available, required) {
  return required ? `${available} of ${required} required documents available` : 'No mandatory documents recorded';
}

function ApplicationList() {
  const [query, setQuery] = useState({ status: '', page: 0 });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: query.page });
    if (query.status) params.set('status', query.status);
    catalogRequest(`/applications?${params}`, { signal: controller.signal }).then(setResult).catch((failure) => {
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
    <section className="space-y-4" aria-label="Application drafts">
      <p><Link to="/scholarships">Browse scholarships</Link> to start a preparation draft.</p>
      <div className="card">
        <Select name="application-status" label="Application status" placeholder="All statuses"
          options={applicationStatuses} value={query.status}
          onChange={(event) => load({ status: event.target.value, page: 0 })} />
      </div>
      {error && <p role="alert">{error} <Button variant="link" onClick={() => load({})}>Retry</Button></p>}
      {!result && !error && <p role="status">Loading drafts…</p>}
      {result?.totalElements === 0 && <p>No application drafts match this view.</p>}
      {result?.items.length > 0 && (
        <ul className="space-y-4">
          {result.items.map((item) => (
            <li className="card" key={item.id}>
              <h2><Link to={`/applications/${item.id}`}>{item.title}</Link></h2>
              <p>{item.provider} · {item.academicYear} · {item.applicationType.toLowerCase()}</p>
              <p>{statusLabel(item.status)} · {documentCount(item.availableRequiredCount, item.requiredCount)}</p>
              {item.provenance === 'DEMO' && <p><strong>Demo policy</strong></p>}
              {item.policyStatus !== 'PUBLISHED' && <p>The pinned policy is no longer current.</p>}
            </li>
          ))}
        </ul>
      )}
      {result && (result.page > 0 || result.totalPages > 1) && (
        <nav aria-label="Application pages" className="flex items-center gap-3">
          <Button disabled={result.page === 0} onClick={() => load({ page: result.page - 1 })}>Previous</Button>
          <span>Page {result.page + 1} of {Math.max(result.page + 1, result.totalPages)}</span>
          <Button disabled={result.page + 1 >= result.totalPages} onClick={() => load({ page: result.page + 1 })}>Next</Button>
        </nav>
      )}
    </section>
  );
}

function ApplicationDetail({ id }) {
  const [draft, setDraft] = useState(null);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const path = `/applications/${encodeURIComponent(id)}`;

  useEffect(() => {
    const controller = new AbortController();
    catalogRequest(path, { signal: controller.signal }).then(setDraft).catch((failure) => {
      if (!controller.signal.aborted) setError(failure.message);
    });
    return () => controller.abort();
  }, [path, retry]);

  async function update(suffix, body) {
    setPending(true);
    setError('');
    try {
      setDraft(await catalogRequest(`${path}/${suffix}`, { method: 'PATCH', body }));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  function changeStatus(status, confirmation) {
    if (!confirmation || window.confirm(confirmation)) update('status', { status });
  }

  if (!draft) {
    return error ? (
      <p role="alert">{error} <Button variant="link" onClick={() => {
        setError('');
        setRetry((count) => count + 1);
      }}>Retry</Button></p>
    ) : <p role="status">Loading application draft…</p>;
  }

  const { guideline, readiness } = draft;
  const editable = draft.status === 'PREPARING' || draft.status === 'READY';

  return (
    <section className="space-y-4" aria-label="Application draft">
      <p><Link to="/applications">Back to application drafts</Link></p>
      {error && <p role="alert">{error} <Button variant="link" disabled={pending} onClick={() => {
        setError('');
        setDraft(null);
        setRetry((count) => count + 1);
      }}>Reload draft</Button></p>}
      <section className="card space-y-4">
        <h2>{guideline.title}</h2>
        <p>{guideline.provider} · {guideline.academicYear} · Revision {guideline.revision} · {draft.applicationType.toLowerCase()}</p>
        <p><strong>{statusLabel(draft.status)}</strong></p>
        {draft.selfReportedAppliedAt && <p>You reported applying externally on {new Date(draft.selfReportedAppliedAt).toLocaleDateString()}.</p>}
        {guideline.provenance === 'DEMO' && <p><strong>Demo policy</strong></p>}
        {guideline.policyStatus !== 'PUBLISHED' && (
          <p>This draft uses a historical policy. <Link to={`/scholarships?id=${guideline.scholarshipId}`}>Check for a current version</Link>.</p>
        )}
        <p>Application window: {readiness.availability.toLowerCase()}{guideline.deadline && ` · Deadline ${guideline.deadline}`}</p>
        <p>Policy eligibility: {readiness.eligibilityStatus.toLowerCase().replaceAll('_', ' ')}</p>
        {readiness.missingProfileFields.length > 0 && <p><Link to="/profile">Review missing profile information</Link>.</p>}
        {guideline.sourceUrl && <p><a href={guideline.sourceUrl} target="_blank" rel="noreferrer">{guideline.sourceTitle}</a></p>}
        <GuidelineFiles documents={guideline.documents} />
        {guideline.demoReferenceText && <blockquote>{guideline.demoReferenceText}</blockquote>}
        {guideline.policyStatus === 'PUBLISHED' && guideline.officialApplicationUrl && (
          <p><a href={guideline.officialApplicationUrl} target="_blank" rel="noreferrer">Official application website</a></p>
        )}
      </section>
      <section className="card space-y-4" aria-label="Document checklist">
        <h3>Document checklist</h3>
        <p aria-live="polite">{documentCount(readiness.availableRequiredCount, readiness.requiredCount)}.</p>
        <p>Availability is self-reported.</p>
        {draft.checklist.map((item) => (
          <div key={item.id}>
            <Select name={item.id} label={`${item.label} (${item.required ? 'required' : 'optional'})`}
              placeholder="" options={documentOptions} value={item.availability} disabled={!editable || pending}
              onChange={(event) => update(`checklist/${item.id}`, { availability: event.target.value })} />
            <GuidelineCitation source={item.source} documents={guideline.documents} />
          </div>
        ))}
      </section>
      <section className="card space-y-4" aria-label="Draft readiness">
        <h3>Preparation readiness</h3>
        {editable && readiness.blockers.length > 0 && (
          <ul>{readiness.blockers.map((blocker) => <li key={blocker}>{blocker}</li>)}</ul>
        )}
        <div className="flex flex-wrap gap-3">
          {draft.status === 'PREPARING' && (
            <Button disabled={!readiness.canMarkReady || pending} onClick={() => changeStatus('READY')}>Mark ready</Button>
          )}
          {editable && (
            <Button variant="outline" disabled={pending}
              onClick={() => changeStatus('APPLIED_EXTERNALLY', 'Record that you applied on the provider’s website?')}>
              Record external application
            </Button>
          )}
          {draft.status !== 'ARCHIVED' && (
            <Button variant="outline" disabled={pending}
              onClick={() => changeStatus('ARCHIVED', 'Archive this preparation draft?')}>Archive draft</Button>
          )}
        </div>
      </section>
    </section>
  );
}

export default function ApplicationsPage() {
  const { id } = useParams();
  return (
    <AppShell title={id ? 'Application Draft' : 'My Applications'}>
      {id ? <ApplicationDetail key={id} id={id} /> : <ApplicationList />}
    </AppShell>
  );
}
