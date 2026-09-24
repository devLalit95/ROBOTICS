import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Building2, GraduationCap, ChevronRight, Bookmark } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';
import Button from '../ui/Button';

/**
 * ScholarshipCard component conforming to design.md §12 and §35.5
 */
const ScholarshipCard = ({ scholarship, onCheckEligibility, isSaved = false, onToggleSave }) => {
  const navigate = useNavigate();

  const {
    id,
    name,
    provider,
    amount,
    deadline,
    educationLevel,
    category,
    eligibilityStatus,
    matchPercentage,
    description,
  } = scholarship;

  return (
    <div
      className="card card--interactive flex flex-col justify-between"
      style={{ height: '100%', position: 'relative' }}
      onClick={() => navigate(`/scholarships/${id}`)}
    >
      <div>
        {/* Top Meta: Provider & Badges */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 text-caption text-muted">
            <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="font-medium text-secondary" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>
              {provider}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {eligibilityStatus && (
              <StatusBadge status={eligibilityStatus} />
            )}
            {onToggleSave && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(id);
                }}
                className="btn-icon btn-icon-sm"
                aria-label={isSaved ? 'Remove from saved' : 'Save scholarship'}
                title={isSaved ? 'Saved' : 'Save'}
              >
                <Bookmark
                  className="w-4 h-4"
                  style={{
                    color: isSaved ? 'var(--color-primary)' : 'var(--color-text-muted)',
                    fill: isSaved ? 'var(--color-primary)' : 'none',
                  }}
                />
              </button>
            )}
          </div>
        </div>

        {/* Title */}
        <h3
          className="text-h4 font-semibold text-primary mb-2"
          style={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            minHeight: '44px',
          }}
        >
          {name}
        </h3>

        {/* Short Description */}
        {description && (
          <p
            className="text-body-sm text-secondary mb-4"
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              minHeight: '38px',
            }}
          >
            {description}
          </p>
        )}

        {/* Details Grid */}
        <div
          style={{
            backgroundColor: 'var(--color-surface-sunken)',
            borderRadius: 'var(--radius-sm, 4px)',
            padding: 'var(--space-3, 12px)',
            marginBottom: 'var(--space-4, 16px)',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 'var(--space-2, 8px)',
          }}
        >
          <div>
            <span className="text-caption text-muted block">Award Amount</span>
            <span className="text-body-sm font-semibold text-brand">
              {amount || '₹25,000 / year'}
            </span>
          </div>

          <div>
            <span className="text-caption text-muted block">Education Level</span>
            <span className="text-body-sm font-medium text-secondary">
              {educationLevel || 'Postgraduate'}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Info: Deadline & Primary CTA */}
      <div
        className="flex items-center justify-between pt-3 mt-2"
        style={{ borderTop: '1px solid var(--color-border)' }}
      >
        <div className="flex items-center gap-1.5 text-caption text-muted">
          <Calendar className="w-3.5 h-3.5 text-warning flex-shrink-0" />
          <span>Due: <strong>{deadline || 'Oct 31, 2026'}</strong></span>
        </div>

        <Button
          variant="outline"
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/scholarships/${id}`);
          }}
          icon={ChevronRight}
          iconPosition="right"
        >
          View Details
        </Button>
      </div>
    </div>
  );
};

export default ScholarshipCard;
