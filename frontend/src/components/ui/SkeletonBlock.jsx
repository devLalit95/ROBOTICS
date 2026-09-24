import React from 'react';

/**
 * SkeletonBlock component conforming to design.md §19
 */
export const SkeletonBlock = ({
  width = '100%',
  height = '20px',
  borderRadius = 'var(--radius-sm, 4px)',
  className = '',
  style = {},
}) => {
  return (
    <div
      className={`skeleton ${className}`}
      style={{
        width,
        height,
        borderRadius,
        ...style,
      }}
    />
  );
};

export default SkeletonBlock;
