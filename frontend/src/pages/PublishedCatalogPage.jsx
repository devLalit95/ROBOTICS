import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import GuidelineCitation from '../components/catalog/GuidelineCitation';
import GuidelineFiles from '../components/catalog/GuidelineFiles';
import AppShell from '../layouts/AppShell';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { catalogRequest } from '../services/catalogApi';

const describeCode = (code) => code?.toLowerCase().replaceAll('_', ' ');

function Condition({ result, documents }) {
  return (
    <li>
      <strong>{result.label || result.operator}</strong> · {describeCode(result.outcome)}
      {result.explanation && <p>{result.explanation}</p>}
      {result.actual !== null && result.actual !== undefined && <p>Profile value: {String(result.actual)}</p>}
      <GuidelineCitation source={result.source} documents={documents} />
      {result.children.length > 0 && (
        <ul>{result.children.map((child) => <Condition key={child.id} result={child} documents={documents} />)}</ul>
      )}
    </li>
  );
}

function ScholarshipPolicy({ detail, check, clearEvaluation, isEvaluating, evaluation, error }) {
  const navigate = useNavigate();
  const [applicationType, setApplicationType] = useState('');
  const [saved, setSaved] = useState(detail.saved);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [creatingDraft, setCreatingDraft] = useState(false);
  const [applicationError, setApplicationError] = useState('');
  const { policy } = detail;

  async function startDraft() {
    setCreatingDraft(true);
    setApplicationError('');
    try {
      const draft = await catalogRequest('/applications', {
        method: 'POST',
        body: { versionId: detail.versionId, applicationType },
      });
      navigate(`/applications/${draft.id}`);
    } catch (failure) {
      setApplicationError(failure.message);
    } finally {
      setCreatingDraft(false);
    }
  }

  async function toggleSaved() {
    setSaving(true);
    setSaveError('');
    try {
      await catalogRequest(`/saved/${detail.id}`, { method: saved ? 'DELETE' : 'PUT' });
      setSaved(!saved);
    } catch (failure) {
      setSaveError(failure.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card space-y-4" aria-label="Scholarship details">
      <h2>{policy.title}</h2>
      <Button variant="outline" loading={saving} onClick={toggleSaved}>
        {saved ? 'Remove bookmark' : 'Save scholarship'}
      </Button>
      {saveError && <p role="alert">{saveError}</p>}
      <p>{policy.description || policy.summary}</p>
      {policy.benefitText && <p>{policy.benefitText}</p>}
      <p>Application window: {describeCode(detail.availability)}{policy.deadline && ` · Deadline ${policy.deadline}`}</p>
      {policy.provenance === 'DEMO' && <p><strong>Demo policy</strong> · {policy.demoReferenceText}</p>}
      {policy.sourceUrl && <a href={policy.sourceUrl} target="_blank" rel="noreferrer">{policy.sourceTitle}</a>}
      <GuidelineFiles documents={detail.documents} />
      {policy.sourceReviewedAt && (
        <p>
          Source reviewed on {policy.sourceReviewedAt}
          {detail.reviewStale && ' · Review may be outdated — verify against the official guideline.'}
        </p>
      )}
      {policy.documentRequirements?.length > 0 && (
        <section aria-label="Document requirements">
          <h3>Document requirements</h3>
          <ul>{policy.documentRequirements.map((item) => (
            <li key={item.documentTypeCode}>{item.label} · {item.required ? 'Required' : 'Optional'}</li>
          ))}</ul>
        </section>
      )}
      {policy.officialApplicationUrl && (
        <p><a href={policy.officialApplicationUrl} target="_blank" rel="noreferrer">Official application website</a></p>
      )}
      <form onSubmit={(event) => { event.preventDefault(); check(detail.versionId, applicationType); }}>
        <label className="form-label" htmlFor="catalog-application-type">Application type</label>
        <select className="select" id="catalog-application-type" value={applicationType}
          onChange={(event) => {
            setApplicationType(event.target.value);
            setApplicationError('');
            clearEvaluation();
          }}>
          <option value="">Unspecified</option>
          <option value="FRESH">Fresh</option>
          <option value="RENEWAL">Renewal</option>
        </select>
        <Button type="submit" loading={isEvaluating}>Check my eligibility</Button>
        <Button variant="outline" disabled={!applicationType} loading={creatingDraft} onClick={startDraft}>
          Start application draft
        </Button>
        {!applicationType && <p>Select Fresh or Renewal to start a draft.</p>}
      </form>
      {applicationError && <p role="alert">{applicationError}</p>}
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
          <ul><Condition result={evaluation.resultTree} documents={detail.documents} /></ul>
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
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('id');
  const [detailState, setDetailState] = useState(null);
  const [view, setView] = useState(null);
  const detail = detailState?.id === selectedId ? detailState.detail : null;
  const detailError = detailState?.id === selectedId ? detailState.error : '';

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams(query);
    catalogRequest(`/scholarships?${params}`, { signal: controller.signal })
      .then(setList)
      .catch((error) => { if (!controller.signal.aborted) setListError(error.message); });
    return () => controller.abort();
  }, [query]);

  useEffect(() => {
    if (!selectedId) return undefined;
    const controller = new AbortController();
    catalogRequest(`/scholarships/${encodeURIComponent(selectedId)}`, { signal: controller.signal })
      .then((detail) => setDetailState({ id: selectedId, detail }))
      .catch((error) => {
        if (!controller.signal.aborted) setDetailState({ id: selectedId, error: error.message });
      });
    return () => controller.abort();
  }, [selectedId]);

  function search(q, page) {
    setList(null);
    setListError('');
    setQuery({ q, page });
  }

  async function check(versionId, applicationType) {
    const request = { versionId, loading: true };
    setView(request);
    try {
      const evaluation = await catalogRequest('/eligibility/evaluate', {
        method: 'POST',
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
              <Button variant="link" onClick={() => setParams({ id: item.id })}>{item.title}</Button>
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
      {selectedId && !detail && !detailError && <p role="status">Loading scholarship details…</p>}
      {detail && <ScholarshipPolicy key={detail.versionId} detail={detail} check={check} clearEvaluation={() => setView(null)}
        isEvaluating={currentView?.loading} evaluation={currentView?.evaluation} error={currentView?.error} />}
    </AppShell>
  );
}
