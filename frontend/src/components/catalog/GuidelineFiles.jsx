import { useState } from 'react';
import Button from '../ui/Button';
import { catalogRequest } from '../../services/catalogApi';

function indexLabel(document) {
  if (document.indexStatus === 'INDEXED') {
    return document.chunkCount ? `Indexed (${document.chunkCount} chunks)` : 'Indexed';
  }
  if (document.indexStatus === 'PROCESSING') return 'Indexing in progress…';
  if (document.indexStatus === 'FAILED') {
    return document.indexError ? `Indexing failed: ${document.indexError}` : 'Indexing failed';
  }
  if (document.indexStatus === 'PENDING') return 'Pending indexing';
  return 'Not indexed for AI';
}

export default function GuidelineFiles({ documents, admin = false, remove, indexDocument, disabled = false }) {
  const [downloading, setDownloading] = useState(null);
  const [error, setError] = useState('');

  async function download(document) {
    setDownloading(document.id);
    setError('');
    try {
      const base = admin ? '/admin/documents' : '/documents';
      const blob = await catalogRequest(`${base}/${document.id}/download`, { binary: true });
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement('a');
      link.href = url;
      link.download = document.displayName;
      window.document.body.appendChild(link);
      link.click();
      link.remove();
      // Keep the object URL alive long enough for the browser to start the download.
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setDownloading(null);
    }
  }

  if (!documents?.length) return null;
  return (
    <section className="space-y-3" aria-label="Guideline files">
      <h3>Guideline files</h3>
      {error && <p role="alert">{error}</p>}
      <ul className="space-y-3">
        {documents.map((document) => (
          <li key={document.id}>
            <Button variant="link" loading={downloading === document.id} disabled={Boolean(downloading)}
              onClick={() => download(document)}>Download {document.displayName}</Button>
            {admin && (
              <>
                <p>{document.pageCount ?? document.lineCount} {document.pageCount ? 'pages' : 'lines'}
                  {' · '}{indexLabel(document)}</p>
                <p>Document ID <code>{document.id}</code></p>
                <div className="flex flex-wrap gap-2">
                  {indexDocument && (document.indexStatus === 'PENDING' || document.indexStatus === 'FAILED') && (
                    <Button variant="outline" disabled={disabled} onClick={() => indexDocument(document)}>
                      {document.indexStatus === 'FAILED' ? 'Retry indexing' : 'Index for AI'}
                    </Button>
                  )}
                  {remove && <Button variant="outline" disabled={disabled} onClick={() => remove(document)}>Remove</Button>}
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
