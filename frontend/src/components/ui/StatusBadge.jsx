import React from 'react';

/**
 * StatusBadge component conforming to design.md §16
 * Pill shape, paired dot, text label, and accessible hidden text
 */
const StatusBadge = ({
  status = 'info',
  label,
  size = 'medium',
  className = '',
}) => {
  const normalize = (status || '').toLowerCase().replace(/\s+/g, '_');

  let type = 'info';
  let defaultLabel = 'Info';

  if (['eligible', 'approved', 'success', 'active', 'pass', 'verified', 'completed'].includes(normalize)) {
    type = 'success';
    defaultLabel = normalize.replace('_', ' ');
  } else if (['not_eligible', 'rejected', 'error', 'failed', 'inactive', 'fail', 'ineligible'].includes(normalize)) {
    type = 'error';
    defaultLabel = normalize === 'not_eligible' ? 'Not Eligible' : normalize.replace('_', ' ');
  } else if (['pending', 'in_review', 'warning', 'processing', 'partially_eligible', 'action_required'].includes(normalize)) {
    type = 'warning';
    defaultLabel = normalize === 'in_review' ? 'In Review' : normalize === 'partially_eligible' ? 'Partially Eligible' : normalize.replace('_', ' ');
  } else if (['ai', 'ai_suggestion', 'ai_generated'].includes(normalize)) {
    type = 'ai';
    defaultLabel = 'AI Suggestion';
  } else {
    type = 'info';
    defaultLabel = normalize.replace('_', ' ');
  }

  const displayLabel = label || defaultLabel;

  return (
    <span
      className={`status-badge status-badge--${type} ${size === 'large' ? 'text-body-sm py-1 px-3' : ''} ${className}`}
      role="status"
    >
      <span className="dot" aria-hidden="true" />
      <span className="sr-only" style={{ position: 'absolute', width: '1px', height: '1px', padding: 0, margin: '-1px', overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 }}>
        Status:
      </span>
      <span>{displayLabel}</span>
    </span>
  );
};

export default StatusBadge;
