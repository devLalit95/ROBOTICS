import React, { useState } from 'react';
import { Bot, CheckCircle2, Clock, AlertTriangle, RotateCcw, ChevronDown, ChevronUp, Terminal } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';
import Button from '../ui/Button';

/**
 * AutomationStepRow component conforming to design.md §35.20
 * Used in UiPath RPA Automation Dashboard
 */
const AutomationStepRow = ({
  run,
  onRetryStep,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const {
    id,
    applicationId,
    studentName,
    scholarshipName,
    currentStep,
    totalSteps = 7,
    status = 'RUNNING',
    duration = '12s',
    timestamp = 'Just now',
    steps = [],
    logs = [],
  } = run;

  return (
    <div
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md, 8px)',
        marginBottom: 'var(--space-3, 12px)',
        overflow: 'hidden',
      }}
    >
      {/* Row Header Summary */}
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface-sunken"
        onClick={() => setIsExpanded(!isExpanded)}
        style={{ transition: 'background-color var(--transition-fast)' }}
      >
        <div className="flex items-center gap-3">
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-sm, 4px)',
              backgroundColor: 'var(--color-warning-tint)',
              color: 'var(--color-warning)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Bot className="w-5 h-5" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-body-sm font-semibold text-primary">
                Job #{id} · {studentName}
              </span>
              <StatusBadge status={status} />
            </div>
            <p className="text-caption text-secondary mt-0.5">
              Target: <strong>{scholarshipName}</strong> (App #{applicationId})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden-mobile">
            <span className="text-caption text-muted block">Duration: {duration}</span>
            <span className="text-caption text-muted">{timestamp}</span>
          </div>

          {status === 'FAILED' && onRetryStep && (
            <Button
              variant="outline"
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onRetryStep(id);
              }}
              icon={RotateCcw}
            >
              Retry Step
            </Button>
          )}

          <button
            type="button"
            className="btn-icon btn-icon-sm"
            aria-label={isExpanded ? 'Collapse logs' : 'Expand logs'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Step-by-Step Progress & Real-Time Console Logs */}
      {isExpanded && (
        <div
          style={{
            borderTop: '1px solid var(--color-border)',
            padding: 'var(--space-4, 16px)',
            backgroundColor: 'var(--color-surface-sunken)',
          }}
        >
          {/* Step Timeline Indicator */}
          <h5 className="text-caption font-semibold text-secondary uppercase tracking-wider mb-3">
            Automation Execution Pipeline (UiPath Worker)
          </h5>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-4">
            {steps.map((st, i) => {
              const isDone = st.status === 'completed';
              const isCurrent = st.status === 'in_progress';
              const isFail = st.status === 'failed';

              return (
                <div
                  key={i}
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-sm, 4px)',
                    padding: '8px 10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0" />
                  ) : isCurrent ? (
                    <Clock className="w-4 h-4 text-brand animate-pulse flex-shrink-0" />
                  ) : isFail ? (
                    <AlertTriangle className="w-4 h-4 text-error flex-shrink-0" />
                  ) : (
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-border-strong)',
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <div style={{ overflow: 'hidden' }}>
                    <div className="text-caption font-medium text-primary" style={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                      {st.name}
                    </div>
                    <div className="text-caption text-muted" style={{ fontSize: '0.6875rem' }}>
                      {st.status.replace('_', ' ')}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Console Logs Box */}
          <div className="flex items-center gap-1.5 text-caption font-semibold text-secondary mb-1.5">
            <Terminal className="w-3.5 h-3.5 text-brand" />
            <span>Worker Execution Log</span>
          </div>

          <div
            style={{
              backgroundColor: '#0D1420',
              color: '#EEF1F5',
              borderRadius: 'var(--radius-sm, 4px)',
              padding: 'var(--space-3, 12px)',
              fontFamily: 'monospace',
              fontSize: '0.75rem',
              maxHeight: '160px',
              overflowY: 'auto',
              lineHeight: 1.5,
            }}
          >
            {logs && logs.length > 0 ? (
              logs.map((log, lIdx) => (
                <div key={lIdx} style={{ color: log.includes('ERROR') ? '#E17E68' : log.includes('SUCCESS') ? '#52B884' : '#8592A8' }}>
                  {log}
                </div>
              ))
            ) : (
              <div style={{ color: '#8592A8' }}>No output logged yet.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AutomationStepRow;
