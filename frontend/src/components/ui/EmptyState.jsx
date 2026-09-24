import React from 'react';
import Button from './Button';

/**
 * EmptyState component conforming to design.md §19
 */
const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`card flex flex-col items-center justify-center text-center p-8 ${className}`}
      style={{ minHeight: '260px' }}
    >
      {Icon && (
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: 'var(--radius-pill)',
            backgroundColor: 'var(--color-surface-sunken)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-text-muted)',
            marginBottom: 'var(--space-4)',
          }}
        >
          <Icon className="w-8 h-8" />
        </div>
      )}
      <h4 className="text-h4 font-semibold text-primary mb-2">{title}</h4>
      {description && (
        <p className="text-body-sm text-secondary mb-6" style={{ maxWidth: '420px' }}>
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <Button variant="primary" size="medium" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
