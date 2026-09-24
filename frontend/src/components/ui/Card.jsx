import React from 'react';

/**
 * Card component compliant with design.md §12
 * Variants: standard, interactive, compact, stat
 */
export const Card = ({
  children,
  variant = 'standard',
  className = '',
  onClick,
  ...props
}) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'interactive':
        return 'card card--interactive';
      case 'compact':
        return 'card card--compact';
      case 'elevated':
        return 'card card--elevated';
      case 'standard':
      default:
        return 'card';
    }
  };

  const isInteractive = variant === 'interactive' || !!onClick;

  return (
    <div
      className={`${getVariantClass()} ${className}`}
      onClick={onClick}
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onKeyDown={
        isInteractive
          ? (e) => {
              if ((e.key === 'Enter' || e.key === ' ') && onClick) {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
      {...props}
    >
      {children}
    </div>
  );
};

/**
 * StatCard component compliant with design.md §12
 */
export const StatCard = ({
  value,
  label,
  icon: Icon,
  trend,
  trendType = 'positive',
  subtext,
  className = '',
  onClick,
}) => {
  return (
    <div
      className={`stat-card ${onClick ? 'card--interactive cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="stat-card-label">{label}</span>
        {Icon && (
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-sm, 4px)',
              backgroundColor: 'var(--color-surface-sunken)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-primary)',
            }}
          >
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="stat-card-value">{value}</div>

      {(trend || subtext) && (
        <div className="flex items-center gap-1.5 mt-2">
          {trend && (
            <span
              className="text-caption font-semibold"
              style={{
                color:
                  trendType === 'positive'
                    ? 'var(--color-success)'
                    : trendType === 'negative'
                    ? 'var(--color-error)'
                    : 'var(--color-text-secondary)',
              }}
            >
              {trend}
            </span>
          )}
          {subtext && <span className="text-caption text-muted">{subtext}</span>}
        </div>
      )}
    </div>
  );
};

export default Card;
