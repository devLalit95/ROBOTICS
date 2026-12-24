import { useNavigate } from 'react-router-dom';
import { Bookmark, ArrowRight, Building2, CalendarClock } from 'lucide-react';
import ScholarshipStatusBadge from './ScholarshipStatusBadge';
import { categoryLabel, levelLabel, formatDate, describeCode } from './labels';

const MAX_CHIPS = 3;

function Chip({ children }) {
  return (
    <span
      style={{
        fontSize: '0.6875rem',
        fontWeight: 600,
        padding: '2px 8px',
        borderRadius: 'var(--radius-pill, 999px)',
        background: 'var(--color-surface-sunken)',
        color: 'var(--color-text-secondary)',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}

/**
 * Compact clickable scholarship card for the catalog list.
 * `item` is a CatalogService.Summary from GET /api/v1/scholarships.
 */
export default function ScholarshipCard({ item, saved = false, onToggleSave, saving = false }) {
  const navigate = useNavigate();
  const open = () => navigate(`/scholarships/${item.id}`, { state: { from: window.location.pathname + window.location.search } });

  const categories = item.categories ?? [];
  const levels = item.educationLevels ?? [];
  const visibleCategories = categories.slice(0, MAX_CHIPS);
  const visibleLevels = levels.slice(0, MAX_CHIPS);

  return (
    <article
      className="card card--interactive"
      role="link"
      tabIndex={0}
      aria-label={`View details for ${item.title}`}
      onClick={open}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open();
        }
      }}
      style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 'var(--space-3, 12px)' }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-3, 12px)' }}>
        <div style={{ minWidth: 0 }}>
          <h3 className="text-h4" style={{ margin: 0 }}>{item.title}</h3>
          <p className="text-body-sm text-secondary" style={{ margin: '4px 0 0', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <Building2 className="w-3.5 h-3.5" />
            <span>{item.provider}</span>
            <span aria-hidden="true">·</span>
            <span>{describeCode(item.providerType)}</span>
            <span aria-hidden="true">·</span>
            <span>AY {item.academicYear}</span>
          </p>
        </div>
        <ScholarshipStatusBadge availability={item.availability} provenance={item.provenance} />
      </div>

      {(item.benefitText || item.summary) && (
        <p className="text-body-sm text-secondary" style={{ margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {item.benefitText || item.summary}
        </p>
      )}

      {(visibleCategories.length > 0 || visibleLevels.length > 0) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {visibleCategories.map((code) => <Chip key={`c-${code}`}>{categoryLabel(code)}</Chip>)}
          {categories.length > MAX_CHIPS && <Chip>+{categories.length - MAX_CHIPS} categories</Chip>}
          {visibleLevels.map((code) => <Chip key={`l-${code}`}>{levelLabel(code)}</Chip>)}
          {levels.length > MAX_CHIPS && <Chip>+{levels.length - MAX_CHIPS} levels</Chip>}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3, 12px)', marginTop: 'auto', paddingTop: 'var(--space-2, 8px)', borderTop: '1px solid var(--color-border)' }}>
        <span className="text-body-sm text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <CalendarClock className="w-3.5 h-3.5" />
          {item.deadline ? `Last date: ${formatDate(item.deadline)}` : item.startDate ? `Opens: ${formatDate(item.startDate)}` : 'No deadline listed'}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2, 8px)' }}>
          <button
            type="button"
            className="btn-icon btn-icon-sm"
            aria-label={saved ? 'Remove saved scholarship' : 'Save scholarship'}
            title={saved ? 'Saved' : 'Save'}
            disabled={saving}
            onClick={(event) => {
              event.stopPropagation();
              onToggleSave?.(item, !saved);
            }}
            style={saved ? { color: 'var(--color-warning)' } : undefined}
          >
            <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
          </button>
          <span className="text-body-sm" style={{ color: 'var(--color-primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            View details <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </span>
      </div>
    </article>
  );
}
