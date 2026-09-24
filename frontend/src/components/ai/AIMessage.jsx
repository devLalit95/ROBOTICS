import React from 'react';
import { Sparkles, FileText, ExternalLink } from 'lucide-react';
import SourceCard from './SourceCard';

/**
 * AIMessage component conforming to design.md §18
 * Left-aligned, --color-ai-tint background, small 'AI' tag, blinking cursor if streaming
 */
const AIMessage = ({
  message,
  isStreaming = false,
  sources = [],
  timestamp,
  onSourceClick,
}) => {
  return (
    <div className="flex items-start gap-3 mb-6" style={{ maxWidth: '85%' }}>
      {/* AI Icon Avatar */}
      <div
        style={{
          width: '32px',
          height: '32px',
          borderRadius: 'var(--radius-pill)',
          backgroundColor: 'var(--color-ai)',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginTop: '2px',
        }}
      >
        <Sparkles className="w-4 h-4" />
      </div>

      <div style={{ flex: 1 }}>
        {/* Chat Bubble */}
        <div className="ai-message-bubble">
          {/* Top Tag & Timestamp */}
          <div className="flex items-center justify-between mb-2">
            <span className="ai-tag">
              <Sparkles className="w-3 h-3" />
              <span>AI ASSISTANT</span>
            </span>

            {timestamp && (
              <span className="text-caption text-muted">{timestamp}</span>
            )}
          </div>

          {/* Message Text */}
          <div
            className="text-body text-primary"
            style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}
          >
            {message}
            {isStreaming && (
              <span
                style={{
                  display: 'inline-block',
                  width: '6px',
                  height: '14px',
                  backgroundColor: 'var(--color-ai)',
                  marginLeft: '4px',
                  verticalAlign: 'middle',
                  animation: 'blink 1s step-end infinite',
                }}
              />
            )}
          </div>
        </div>

        {/* Source Documents References / RAG Citations (§18) */}
        {sources && sources.length > 0 && (
          <div className="mt-3">
            <div className="text-caption font-semibold text-secondary mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-ai" />
              <span>{sources.length === 1 ? 'Source Reference' : 'Sources / Citations'}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {sources.map((src, index) => (
                <SourceCard
                  key={index}
                  source={src}
                  onClick={() => onSourceClick && onSourceClick(src)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIMessage;
