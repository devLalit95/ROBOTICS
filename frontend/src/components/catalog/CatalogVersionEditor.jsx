import { useState } from 'react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import AdminGuidelines from './AdminGuidelines';
import { catalogRequest } from '../../services/catalogApi';

const metadataFields = [
  { name: 'title', label: 'Title', required: true, maxLength: 200 },
  { name: 'provider', label: 'Provider', required: true, maxLength: 200 },
  { name: 'academicYear', label: 'Academic year', required: true, pattern: '[0-9]{4}-[0-9]{2}', placeholder: '2026-27' },
  { name: 'summary', label: 'Summary', type: 'textarea', maxLength: 2000 },
  { name: 'description', label: 'Description', type: 'textarea', maxLength: 12000 },
  { name: 'benefitText', label: 'Benefits', type: 'textarea', maxLength: 2000 },
  { name: 'startDate', label: 'Application start', type: 'date' },
  { name: 'deadline', label: 'Application deadline', type: 'date' },
  { name: 'officialApplicationUrl', label: 'Official application URL', type: 'url', maxLength: 2000 },
];

const providerTypes = [
  { value: 'GOVERNMENT', label: 'Government' },
  { value: 'INSTITUTION', label: 'Institution' },
  { value: 'PRIVATE', label: 'Private' },
  { value: 'OTHER', label: 'Other' },
];

const provenanceOptions = [
  { value: 'VERIFIED_SOURCE', label: 'Reviewed public reference' },
  { value: 'DEMO', label: 'Demo reference' },
];

function formatDraft(version) {
  const draft = version?.draft || {};
  return {
    ...draft,
    provenance: draft.provenance || 'VERIFIED_SOURCE',
    rulesJson: version?.rulesJsonText ?? (draft.rulesJson ? JSON.stringify(draft.rulesJson, null, 2) : ''),
    documentRequirements: draft.documentRequirements ? JSON.stringify(draft.documentRequirements, null, 2) : '',
  };
}

function jsonValue(text, label, expected, optional = false) {
  const value = text.trim();
  if (!value && optional) return 'null';
  let parsed;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error(`${label} needs valid JSON.`);
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed) !== (expected === 'array')) {
    throw new Error(`${label} needs a JSON ${expected}.`);
  }
  return value;
}

function draftBody(form) {
  const { rulesJson, documentRequirements, ...rest } = form;
  const metadata = Object.fromEntries(Object.entries(rest).map(([key, value]) => [
    key, typeof value === 'string' ? value.trim() || null : value,
  ]));
  metadata.documentRequirementsReviewed = Boolean(metadata.documentRequirementsReviewed);
  if (metadata.provenance === 'DEMO') metadata.sourceUrl = null;
  else metadata.demoReferenceText = null;
  // Keep rule numbers as entered. JavaScript's number conversion can round policy thresholds.
  const rules = jsonValue(rulesJson, 'Eligibility rules', 'object', true);
  const documents = jsonValue(documentRequirements, 'Document requirements', 'array', true);
  return `{${JSON.stringify(metadata).slice(1, -1)},"rulesJson":${rules},"documentRequirements":${documents}}`;
}

export default function CatalogVersionEditor({ initial, onBack }) {
  const [version, setVersion] = useState(initial);
  const [form, setForm] = useState(() => formatDraft(initial));
  const [slug, setSlug] = useState(initial?.slug || '');
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [validation, setValidation] = useState(null);
  const [preview, setPreview] = useState(null);
  const [profile, setProfile] = useState('{}');

  const editable = !version || version.status === 'DRAFT';
  const path = version ? `/admin/versions/${version.id}` : null;
  const lock = { lockVersion: version?.lockVersion };

  function edit(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setDirty(true);
    setValidation(null);
    setPreview(null);
  }

  function applyVersion(next, notice) {
    setVersion(next);
    setForm(formatDraft(next));
    setSlug(next.slug);
    setDirty(false);
    setValidation(null);
    setPreview(null);
    setMessage(notice);
  }

  async function run(action, work) {
    setPending(action);
    setError('');
    setMessage('');
    try {
      await work();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending('');
    }
  }

  function save(event) {
    event.preventDefault();
    run('save', async () => {
      const draft = draftBody(form);
      const options = version
        ? { method: 'PUT', body: `{"lockVersion":${version.lockVersion},"draft":${draft}}` }
        : { method: 'POST', body: `{"slug":${JSON.stringify(slug.trim())},"draft":${draft}}` };
      applyVersion(await catalogRequest(path || '/admin/scholarships', options), 'Draft saved.');
    });
  }

  function transition(action, notice) {
    run(action, async () => {
      applyVersion(await catalogRequest(`${path}/${action}`, { method: 'POST', body: lock }), notice);
    });
  }

  function reload() {
    if (dirty && !window.confirm('Discard unsaved edits and reload the saved version?')) return;
    run('reload', async () => applyVersion(await catalogRequest(path), 'Saved version reloaded.'));
  }

  function discard() {
    if (!window.confirm('Discard this draft? This action cannot be undone.')) return;
    run('discard', async () => {
      await catalogRequest(`${path}?lockVersion=${version.lockVersion}`, { method: 'DELETE' });
      onBack();
    });
  }

  return (
    <section className="space-y-4">
      <Button variant="link" disabled={Boolean(pending)} onClick={() => {
        if (!dirty || window.confirm('Leave with unsaved edits?')) onBack();
      }}>Back to scholarship versions</Button>
      <h2>{version ? `${version.draft.title} · Revision ${version.revision}` : 'New scholarship draft'}</h2>
      {version && <p>{version.status} · {version.draft.provenance === 'DEMO' ? 'Demo' : 'Reviewed public reference'}</p>}
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <form className="card space-y-4" onSubmit={save}>
        <fieldset disabled={!editable || Boolean(pending)}>
          <legend>Scholarship details</legend>
          {!version && (
            <Input name="slug" label="Scholarship slug" required maxLength={180} pattern="[a-z0-9]+(-[a-z0-9]+)*"
              helperText="Use lowercase letters, numbers and hyphens."
              value={slug} onChange={(event) => { setSlug(event.target.value); setDirty(true); }} />
          )}
          {metadataFields.map((field) => (
            <Input key={field.name} {...field} readOnly={Boolean(version) && field.name === 'academicYear'}
              value={form[field.name] ?? ''} onChange={(event) => edit(field.name, event.target.value)} />
          ))}
          <Select name="providerType" label="Provider type" value={form.providerType ?? ''} options={providerTypes}
            onChange={(event) => edit('providerType', event.target.value)} />
        </fieldset>

        <fieldset disabled={!editable || Boolean(pending)}>
          <legend>Evidence and eligibility</legend>
          <Select name="provenance" label="Source type" value={form.provenance} options={provenanceOptions}
            placeholder="" onChange={(event) => edit('provenance', event.target.value)} />
          <Input name="sourceTitle" label="Source title" value={form.sourceTitle ?? ''} maxLength={200}
            onChange={(event) => edit('sourceTitle', event.target.value)} />
          <Input name="sourceReviewedAt" label="Source reviewed on" type="date" value={form.sourceReviewedAt ?? ''}
            onChange={(event) => edit('sourceReviewedAt', event.target.value)} />
          {form.provenance === 'DEMO' ? (
            <Input name="demoReferenceText" label="Demo reference text" type="textarea" maxLength={4000}
              value={form.demoReferenceText ?? ''} onChange={(event) => edit('demoReferenceText', event.target.value)} />
          ) : (
            <Input name="sourceUrl" label="Reviewed source URL" type="url" value={form.sourceUrl ?? ''} maxLength={2000}
              onChange={(event) => edit('sourceUrl', event.target.value)} />
          )}
          <Input name="rulesJson" label="Eligibility rules JSON" type="textarea" rows={12} spellCheck={false}
            value={form.rulesJson} onChange={(event) => edit('rulesJson', event.target.value)}
            helperText="Cite a reviewed reference or an attached document ID with a PDF page or TXT line range." />
          <Input name="documentRequirements" label="Document requirements JSON" type="textarea" rows={5} spellCheck={false}
            value={form.documentRequirements} onChange={(event) => edit('documentRequirements', event.target.value)}
            helperText="Enter an array. Use [] if there are no document requirements." />
          <label>
            <input type="checkbox" checked={Boolean(form.documentRequirementsReviewed)}
              onChange={(event) => edit('documentRequirementsReviewed', event.target.checked)} />
            {' '}I reviewed the document requirements
          </label>
        </fieldset>
        {editable && <Button type="submit" loading={pending === 'save'} disabled={Boolean(pending)}>Save draft</Button>}
      </form>

      {version && <AdminGuidelines key={version.id} versionId={version.id} editable={editable}
        disabled={Boolean(pending)} onChange={() => setValidation(null)} />}

      {version && (
        <section className="card space-y-4" aria-label="Version actions">
          {dirty && <p>Save your edits before validating or previewing the policy.</p>}
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" disabled={Boolean(pending)} onClick={reload}>Reload saved version</Button>
            {editable && (
              <>
                <Button disabled={dirty || Boolean(pending)} onClick={() => run('validate', async () => {
                  setValidation(null);
                  setValidation(await catalogRequest(`${path}/validate`, { method: 'POST' }));
                })}>Validate draft</Button>
                <Button disabled={dirty || !validation?.publishable || Boolean(pending)}
                  onClick={() => transition('publish', 'Policy published.')}>Publish</Button>
                <Button variant="destructive" disabled={Boolean(pending)} onClick={discard}>Discard draft</Button>
              </>
            )}
            {!editable && (
              <Button disabled={Boolean(pending)} onClick={() => run('clone', async () => {
                applyVersion(await catalogRequest(`/admin/scholarships/${version.scholarshipId}/versions`, {
                  method: 'POST', body: { cloneVersionId: version.id },
                }), 'New draft revision created.');
              })}>Clone as draft</Button>
            )}
            {version.status === 'PUBLISHED' && (
              <Button variant="outline" disabled={Boolean(pending)}
                onClick={() => transition('archive', 'Published version archived.')}>Archive</Button>
            )}
          </div>
          {validation && (
            <div role="status">
              {validation.publishable ? <p>Ready to publish.</p> : (
                <ul>{validation.errors.map((item) => <li key={item}>{item}</li>)}</ul>
              )}
            </div>
          )}
          <Input name="syntheticProfile" label="Synthetic profile JSON" type="textarea" rows={4} spellCheck={false}
            value={profile} onChange={(event) => { setProfile(event.target.value); setPreview(null); }}
            disabled={Boolean(pending)} helperText="Use fictional data to test eligibility conditions." />
          <Button variant="secondary" disabled={dirty || Boolean(pending)} onClick={() => run('preview', async () => {
            setPreview(null);
            const facts = jsonValue(profile, 'Synthetic profile', 'object');
            const result = await catalogRequest(`${path}/preview`, {
              method: 'POST', body: `{"syntheticProfile":${facts}}`,
            });
            setPreview(result.evaluation);
          })}>Preview eligibility</Button>
          {preview && (
            <div role="status">
              <p>Synthetic result: {preview.eligibilityStatus.toLowerCase().replaceAll('_', ' ')}</p>
              {preview.missingProfileFields.length > 0 && <p>Missing fields: {preview.missingProfileFields.join(', ')}</p>}
              <details><summary>Condition results</summary><pre style={{ overflowX: 'auto' }}>{JSON.stringify(preview.resultTree, null, 2)}</pre></details>
            </div>
          )}
        </section>
      )}
    </section>
  );
}
