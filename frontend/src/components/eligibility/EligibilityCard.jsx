import React from 'react';
import { Check, X, ShieldCheck, AlertCircle } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';

/**
 * EligibilityCard component conforming to design.md §18
 * Shows criterion name, required value, user's value, match/mismatch icon, and verified status
 */
const EligibilityCard = ({
  criterionName,
  requiredValue,
  studentValue,
  isPassed,
  isRuleVerified = true,
  explanation,
  className = '',
}) => {
  return (
    <div
      style={{
        backgroundColor: 'var(--color-surface)',
        border: `1px solid ${isPassed ? 'var(--color-border)' : 'var(--color-border-strong)'}`,
        borderLeft: `3px solid var(--color-${isPassed ? 'success' : 'error'})`,
        borderRadius: 'var(--radius-md, 8px)',
        padding: 'var(--space-4, 16px)',
        marginBottom: 'var(--space-3, 12px)',
        transition: 'all var(--transition-fast)',
      }}
      className={className}
    >
      <div className="flex items-start justify-between gap-4">
        {/* Left: Icon & Criterion Info */}
        <div className="flex items-start gap-3">
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              backgroundColor: isPassed ? 'var(--color-success-tint)' : 'var(--color-error-tint)',
              color: isPassed ? 'var(--color-success)' : 'var(--color-error)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              marginTop: '2px',
            }}
          >
            {isPassed ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-body font-semibold text-primary">
                {criterionName}
              </h4>
              <StatusBadge
                status={isPassed ? 'eligible' : 'not_eligible'}
                label={isPassed ? 'PASS' : 'FAIL'}
              />
            </div>

            {explanation && (
              <p className="text-body-sm text-secondary mt-1">
                {explanation}
              </p>
            )}

            {/* Comparison Details */}
            <div className="flex flex-wrap items-center gap-4 mt-2 text-caption">
              <div>
                <span className="text-muted">Required: </span>
                <strong className="text-secondary">{requiredValue}</strong>
              </div>
              <span className="text-muted">•</span>
              <div>
                <span className="text-muted">Your Profile: </span>
                <strong style={{ color: isPassed ? 'var(--color-success)' : 'var(--color-error)' }}>
                  {studentValue}
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Verification Marker (§18) */}
        {isRuleVerified && (
          <div
            className="flex items-center gap-1.5 px-2 py-1 text-caption font-medium"
            style={{
              backgroundColor: 'var(--color-surface-sunken)',
              borderRadius: 'var(--radius-sm, 4px)',
              color: 'var(--color-ai)',
              whiteSpace: 'nowrap',
            }}
            title="Verified against deterministic rules engine"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Rule Verified</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default EligibilityCard;
