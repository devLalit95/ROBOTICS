import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../layouts/AppShell';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import authService from '../services/authService';

const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
const describeCode = (code) => code?.toLowerCase().replaceAll('_', ' ');

async function catalogRequest(path, { body, signal } = {}) {
  const token = authService.getToken();
  const response = await fetch(`${apiBase}/v1${path}`, {
    method: body ? 'POST' : 'GET',
    signal,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401) throw new Error('Sign in to use the scholarship catalog.');
  if (response.status === 403) throw new Error('Sign in with a student account to check your eligibility.');
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.message || 'The catalog request failed. Try again.');
  }
  return response.json();
}

function Condition({ result }) {
  return (
    <li>
      <strong>{result.label || result.operator}</strong> · {describeCode(result.outcome)}
      {result.explanation && <p>{result.explanation}</p>}
      {result.actual !== null && result.actual !== undefined && <p>Profile value: {String(result.actual)}</p>}
      {result.source?.excerpt && <blockquote>{result.source.excerpt}</blockquote>}
      {result.source?.title && <small>{result.source.title} · {result.source.section}</small>}
      {result.children.length > 0 && (
        <ul>{result.children.map((child) => <Condition key={child.id} result={child} />)}</ul>
      )}
    </li>
  );
}

function ScholarshipPolicy({ detail, check, clearEvaluation, isEvaluating, evaluation, error }) {
  const [applicationType, setApplicationType] = useState('');
  const { policy } = detail;

  return (
    <section className="card space-y-4" aria-label="Scholarship details">
      <h2>{policy.title}</h2>
      <p>{policy.description || policy.summary}</p>
      {policy.benefitText && <p>{policy.benefitText}</p>}
      <p>Application window: {describeCode(detail.availability)}{policy.deadline && ` · Deadline ${policy.deadline}`}</p>
      {policy.provenance === 'DEMO' && <p><strong>Demo policy</strong> · {policy.demoReferenceText}</p>}
      {policy.sourceUrl && <a href={policy.sourceUrl} target="_blank" rel="noreferrer">{policy.sourceTitle}</a>}
      {policy.officialApplicationUrl && (
        <p><a href={policy.officialApplicationUrl} target="_blank" rel="noreferrer">Official application website</a></p>
      )}
      <form onSubmit={(event) => { event.preventDefault(); check(detail.versionId, applicationType); }}>
        <label className="form-label" htmlFor="catalog-application-type">Application type</label>
        <select className="select" id="catalog-application-type" value={applicationType}
          onChange={(event) => {
            setApplicationType(event.target.value);
            clearEvaluation();
          }}>
          <option value="">Unspecified</option>
          <option value="FRESH">Fresh</option>
          <option value="RENEWAL">Renewal</option>
        </select>
        <Button type="submit" loading={isEvaluating}>Check my eligibility</Button>
      </form>
      {error && <p role="alert">{error}</p>}
      {evaluation && (
        <div aria-live="polite">
          <h3>{describeCode(evaluation.eligibilityStatus)}</h3>
          <p>{evaluation.disclaimer}</p>
          {evaluation.missingProfileFields.length > 0 && (
            <p>Missing information: {evaluation.missingProfileFields.join(', ')}. <Link to="/profile">Open profile</Link></p>
          )}
          {evaluation.manualChecks.length > 0 && (
            <ul>{evaluation.manualChecks.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
          )}
          <ul><Condition result={evaluation.resultTree} /></ul>
        </div>
      )}
    </section>
  );
}

export default function PublishedCatalogPage() {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState({ q: '', page: 0 });
  const [list, setList] = useState(null);
  const [listError, setListError] = useState('');
  const [selection, setSelection] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailError, setDetailError] = useState('');
  const [view, setView] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams(query);
    catalogRequest(`/scholarships?${params}`, { signal: controller.signal })
      .then(setList)
      .catch((error) => { if (!controller.signal.aborted) setListError(error.message); });
    return () => controller.abort();
  }, [query]);

  useEffect(() => {
    if (!selection) return undefined;
    const controller = new AbortController();
    catalogRequest(`/scholarships/${selection.id}`, { signal: controller.signal })
      .then(setDetail)
      .catch((error) => { if (!controller.signal.aborted) setDetailError(error.message); });
    return () => controller.abort();
  }, [selection]);

  function search(q, page) {
    setList(null);
    setListError('');
    setQuery({ q, page });
  }

  function select(id) {
    setSelection({ id });
    setDetail(null);
    setDetailError('');
    setView(null);
  }

  async function check(versionId, applicationType) {
    const request = { versionId, loading: true };
    setView(request);
    try {
      const evaluation = await catalogRequest('/eligibility/evaluate', {
        body: { versionId, applicationType: applicationType || null },
      });
      setView((current) => current === request ? { versionId, evaluation } : current);
    } catch (error) {
      setView((current) => current === request ? { versionId, error: error.message } : current);
    }
  }

  const currentView = view?.versionId === detail?.versionId ? view : null;

  return (
    <AppShell title="Browse Scholarships">
      <form className="card space-y-4" onSubmit={(event) => { event.preventDefault(); search(input, 0); }}>
        <Input name="q" label="Search published scholarships" type="search"
          value={input} maxLength={200} onChange={(event) => setInput(event.target.value)} />
        <Button type="submit">Search</Button>
      </form>
      {listError && <p role="alert">{listError}</p>}
      {!list && !listError && <p role="status">Loading scholarships…</p>}
      {list?.items.length === 0 && <p>No published scholarships match your search.</p>}
      {list?.items.length > 0 && (
        <ul className="space-y-4">
          {list.items.map((item) => (
            <li key={item.id} className="card">
              <Button variant="link" onClick={() => select(item.id)}>{item.title}</Button>
              <p>{item.provider} · {item.academicYear} · {describeCode(item.availability)}</p>
              {item.provenance === 'DEMO' && <strong>Demo policy</strong>}
              {item.summary && <p>{item.summary}</p>}
            </li>
          ))}
        </ul>
      )}
      {list?.totalPages > 1 && (
        <nav aria-label="Catalog pages">
          <Button disabled={list.page === 0} onClick={() => search(query.q, list.page - 1)}>Previous</Button>
          <span> Page {list.page + 1} of {list.totalPages} </span>
          <Button disabled={list.page + 1 >= list.totalPages} onClick={() => search(query.q, list.page + 1)}>Next</Button>
        </nav>
      )}
      {detailError && <p role="alert">{detailError}</p>}
      {selection && !detail && !detailError && <p role="status">Loading scholarship details…</p>}
      {detail && <ScholarshipPolicy key={detail.versionId} detail={detail} check={check} clearEvaluation={() => setView(null)}
        isEvaluating={currentView?.loading} evaluation={currentView?.evaluation} error={currentView?.error} />}
    </AppShell>
  );
}
