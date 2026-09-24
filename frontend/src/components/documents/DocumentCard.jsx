import React from 'react';
import { FileText, Download, Eye, Trash2, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';

/**
 * DocumentCard component conforming to design.md §20-27
 */
const DocumentCard = ({
  document,
  onView,
  onDownload,
  onDelete,
  readOnly = false,
}) => {
  const {
    id,
    name,
    category,
    size,
    uploadedAt,
    status = 'VERIFIED',
    type = 'PDF',
  } = document;

  return (
    <div
      className="card flex flex-col justify-between"
      style={{
        padding: 'var(--space-4, 16px)',
        position: 'relative',
        height: '100%',
      }}
    >
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-sm, 4px)',
                backgroundColor: 'var(--color-primary-tint)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <FileText className="w-5 h-5" />
            </div>

            <div>
              <span className="text-caption text-muted block uppercase" style={{ fontSize: '0.6875rem' }}>
                {category || 'Document'}
              </span>
              <h4
                className="text-body-sm font-semibold text-primary"
                style={{
                  wordBreak: 'break-word',
                  display: '-webkit-box',
                  WebkitLineClamp: 1,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
                title={name}
              >
                {name}
              </h4>
            </div>
          </div>

          <StatusBadge status={status} />
        </div>

        <div className="flex items-center justify-between text-caption text-muted mt-2">
          <span>{size || '1.2 MB'}</span>
          <span>{uploadedAt || 'Uploaded recently'}</span>
        </div>
      </div>

      <div
        className="flex items-center justify-end gap-1 pt-3 mt-3"
        style={{ borderTop: '1px solid var(--color-border)' }}
      >
        {onView && (
          <button
            type="button"
            onClick={() => onView(document)}
            className="btn-icon btn-icon-sm"
            title="Preview document"
            aria-label="Preview document"
          >
            <Eye className="w-4 h-4 text-secondary" />
          </button>
        )}

        {onDownload && (
          <button
            type="button"
            onClick={() => onDownload(document)}
            className="btn-icon btn-icon-sm"
            title="Download document"
            aria-label="Download document"
          >
            <Download className="w-4 h-4 text-secondary" />
          </button>
        )}

        {!readOnly && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(id)}
            className="btn-icon btn-icon-sm"
            title="Delete document"
            aria-label="Delete document"
          >
            <Trash2 className="w-4 h-4 text-error" />
          </button>
        )}
      </div>
    </div>
  );
};

export default DocumentCard;
