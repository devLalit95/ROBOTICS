import React, { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Drawer component compliant with design.md §14
 * Right slide-in drawer used for details view
 */
const Drawer = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  width = '480px',
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="drawer-content"
        style={{ maxWidth: width }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between p-6"
          style={{
            borderBottom: '1px solid var(--color-border)',
            position: 'sticky',
            top: 0,
            background: 'var(--color-surface)',
            zIndex: 10,
          }}
        >
          <div>
            <h3 className="text-h3 font-semibold text-primary">{title}</h3>
            {subtitle && <p className="text-body-sm text-secondary mt-1">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="btn-icon btn-icon-sm" aria-label="Close drawer">
            <X className="w-5 h-5 text-secondary" />
          </button>
        </div>

        <div className="p-6">{children}</div>

        {footer && (
          <div
            className="flex items-center justify-end gap-3 p-4 px-6"
            style={{
              borderTop: '1px solid var(--color-border)',
              position: 'sticky',
              bottom: 0,
              background: 'var(--color-surface-sunken)',
              zIndex: 10,
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Drawer;
