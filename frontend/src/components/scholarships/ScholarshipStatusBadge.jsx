import { AVAILABILITY_META } from './labels';

/**
 * Availability + provenance badges for a scholarship.
 */
export default function ScholarshipStatusBadge({ availability, provenance, className = '' }) {
  const meta = AVAILABILITY_META[availability] ?? AVAILABILITY_META.UNKNOWN;
  return (
    <span className={`inline-flex items-center gap-2 flex-wrap ${className}`}>
      <span className={`status-badge status-badge--${meta.variant}`}>
        <span className="dot" />
        {meta.label}
      </span>
      {provenance === 'DEMO' ? (
        <span className="status-badge status-badge--warning">
          <span className="dot" />
          Demo
        </span>
      ) : provenance === 'VERIFIED_SOURCE' ? (
        <span className="status-badge status-badge--info">
          <span className="dot" />
          Verified
        </span>
      ) : null}
    </span>
  );
}
