import React from 'react';

/**
 * ConfidenceIndicator component conforming to design.md §18
 * 3-segment bar (Low/Medium/High) in muted colors for AI-only inferences
 */
const ConfidenceIndicator = ({ level = 'Medium', className = '' }) => {
  const norm = (level || '').toLowerCase();
  const activeSegments = norm === 'high' ? 3 : norm === 'medium' ? 2 : 1;

  const getColor = () => {
    if (activeSegments === 3) return 'var(--color-success)';
    if (activeSegments === 2) return 'var(--color-ai)';
    return 'var(--color-warning)';
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-caption text-muted">Confidence:</span>
      <div className="flex items-center gap-1" style={{ width: '48px' }}>
        {[1, 2, 3].map((seg) => (
          <div
            key={seg}
            style={{
              height: '6px',
              flex: 1,
              borderRadius: '2px',
              backgroundColor:
                seg <= activeSegments
                  ? getColor()
                  : 'var(--color-surface-sunken)',
              transition: 'background-color var(--transition-fast)',
            }}
          />
        ))}
      </div>
      <span className="text-caption font-medium text-secondary capitalize">
        {level}
      </span>
    </div>
  );
};

export default ConfidenceIndicator;
