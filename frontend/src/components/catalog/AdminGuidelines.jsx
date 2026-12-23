import { useEffect, useRef, useState } from 'react';
import Button from '../ui/Button';
import GuidelineFiles from './GuidelineFiles';
import { catalogRequest } from '../../services/catalogApi';

export default function AdminGuidelines({ versionId, editable, disabled, onChange }) {
  const [files, setFiles] = useState(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const input = useRef(null);
  const path = `/admin/versions/${versionId}/documents`;

  useEffect(() => {
    const controller = new AbortController();
    catalogRequest(path, { signal: controller.signal }).then(setFiles).catch((failure) => {
      if (!controller.signal.aborted) setError(failure.message);
    });
    return () => controller.abort();
  }, [path]);

  useEffect(() => {
    if (!files?.some((doc) => doc.indexStatus === 'PROCESSING')) return undefined;
    const timer = window.setInterval(() => {
      catalogRequest(path).then(setFiles).catch(() => {});
    }, 1500);
    return () => window.clearInterval(timer);
  }, [files, path]);

  async function change(work) {
    setPending(true);
    setError('');
    setMessage('');
    try {
      const message = await work();
      setFiles(await catalogRequest(path));
      setMessage(message);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  function upload(event) {
    event.preventDefault();
    const file = input.current.files[0];
    if (!file) return;
    change(async () => {
      const form = new FormData();
      form.append('file', file);
      await catalogRequest(path, { method: 'POST', body: form });
      input.current.value = '';
      onChange();
      return 'Guideline attached.';
    });
  }

  function indexDocument(document) {
    change(async () => {
      const updated = await catalogRequest(`/admin/documents/${document.id}/index`, { method: 'POST' });
      return updated.indexStatus === 'INDEXED' ? 'Guideline indexed.' : 'Guideline indexing started.';
    });
  }

  function remove(document) {
    if (!window.confirm(`Remove the guideline ${document.displayName}?`)) return;
    change(async () => {
      await catalogRequest(`/admin/documents/${document.id}`, { method: 'DELETE' });
      onChange();
      return 'Guideline removed.';
    });
  }

  return (
    <section className="card space-y-4" aria-label="Guideline evidence">
      <h3>Guideline evidence</h3>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {!files && !error && <p role="status">Loading guidelines…</p>}
      {files?.length === 0 && <p>No files attached.</p>}
      {editable && (
        <form className="space-y-3" onSubmit={upload}>
          <label className="form-label" htmlFor="guideline-file">Policy guideline</label>
          <input id="guideline-file" ref={input} type="file" accept=".pdf,.txt" required disabled={pending || disabled} />
          <p>Text-based PDF or UTF-8 TXT, up to 10 MiB. Use synthetic evidence for demo policies.</p>
          <Button type="submit" disabled={disabled} loading={pending}>Attach guideline</Button>
        </form>
      )}
      <GuidelineFiles documents={files} admin remove={editable ? remove : undefined}
        indexDocument={indexDocument} disabled={pending || disabled} />
    </section>
  );
}
