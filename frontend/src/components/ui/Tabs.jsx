import React from 'react';

/**
 * Tabs component conforming to design.md §15
 * Underline style, keyboard navigable
 */
const Tabs = ({
  tabs = [],
  activeTab,
  onChange,
  className = '',
}) => {
  return (
    <div className={`tabs-header ${className}`} role="tablist">
      {tabs.map((tab) => {
        const id = typeof tab === 'object' ? tab.id : tab;
        const label = typeof tab === 'object' ? tab.label : tab;
        const count = typeof tab === 'object' ? tab.count : undefined;
        const isActive = activeTab === id;

        return (
          <button
            key={id}
            role="tab"
            aria-selected={isActive}
            className={`tab-btn ${isActive ? 'is-active' : ''}`}
            onClick={() => onChange(id)}
          >
            <span>{label}</span>
            {count !== undefined && (
              <span
                style={{
                  marginLeft: '8px',
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: 'var(--font-size-caption)',
                  backgroundColor: isActive
                    ? 'var(--color-primary-tint)'
                    : 'var(--color-surface-sunken)',
                  color: isActive
                    ? 'var(--color-primary)'
                    : 'var(--color-text-secondary)',
                }}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;
