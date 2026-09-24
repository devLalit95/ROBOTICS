import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import Button from './Button';

/**
 * Modal component compliant with design.md §14
 */
const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'medium',
  closeOnBackdrop = true,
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

  const getMaxWidth = () => {
    switch (size) {
      case 'small':
        return '480px';
      case 'large':
        return '800px';
      case 'xlarge':
        return '1024px';
      case 'medium':
      default:
        return '640px';
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={closeOnBackdrop ? onClose : undefined}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="modal-content"
        style={{ maxWidth: getMaxWidth() }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between p-6"
          style={{ borderBottom: '1px solid var(--color-border)' }}
        >
          <div>
            <h3 id="modal-title" className="text-h3 font-semibold text-primary">
              {title}
            </h3>
            {subtitle && (
              <p className="text-body-sm text-secondary mt-1">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="btn-icon btn-icon-sm"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5 text-secondary" />
          </button>
        </div>

        <div className="p-6">{children}</div>

        {footer && (
          <div
            className="flex items-center justify-end gap-3 p-4 px-6"
            style={{
              borderTop: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-surface-sunken)',
              borderBottomLeftRadius: 'var(--radius-md)',
              borderBottomRightRadius: 'var(--radius-md)',
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
