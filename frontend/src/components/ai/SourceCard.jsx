import React from 'react';
import { FileText, ExternalLink } from 'lucide-react';

/**
 * SourceCard component conforming to design.md §18
 * Compact reference chip shown beneath AIMessage when RAG retrieval was used
 */
const SourceCard = ({ source, onClick }) => {
  const { title, documentName, page, section } = source;

  return (
    <button
      type="button"
      className="source-card"
      onClick={onClick}
      title={`Click to view source excerpt: ${documentName || title} (Page ${page || '1'})`}
    >
      <FileText className="w-3.5 h-3.5 text-ai flex-shrink-0" />
      <span className="font-medium text-primary">
        {documentName || title}
      </span>
      {page && (
        <span className="text-muted">
          · p.{page}
        </span>
      )}
      {section && (
        <span className="text-muted">
          · §{section}
        </span>
      )}
      <ExternalLink className="w-3 h-3 text-muted" />
    </button>
  );
};

export default SourceCard;
