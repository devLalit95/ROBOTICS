import React from 'react';
import { AlertCircle } from 'lucide-react';

/**
 * Input component conforming to design.md §11
 * Supports text, number, email, password, search, textarea
 * Handles error, helperText, required indicator, and changed state highlight
 */
const Input = ({
  id,
  name,
  label,
  type = 'text',
  error,
  helperText,
  required = false,
  isChanged = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className = '',
  rows = 3,
  ...props
}) => {
  const inputId = id || name;
  const isTextarea = type === 'textarea';

  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
          {required && (
            <span className="required" aria-hidden="true">*</span>
          )}
        </label>
      )}

      <div style={{ position: 'relative', width: '100%' }}>
        {LeftIcon && (
          <div
            style={{
              position: 'absolute',
              left: '12px',
              top: isTextarea ? '12px' : '50%',
              transform: isTextarea ? 'none' : 'translateY(-50%)',
              color: 'var(--color-text-muted)',
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <LeftIcon className="w-4 h-4" />
          </div>
        )}

        {isTextarea ? (
          <textarea
            id={inputId}
            name={name}
            rows={rows}
            className={`textarea ${error ? 'is-error' : ''} ${isChanged ? 'is-changed' : ''}`}
            style={{
              paddingLeft: LeftIcon ? '36px' : 'var(--space-3)',
              paddingRight: RightIcon ? '36px' : 'var(--space-3)',
            }}
            aria-invalid={error ? 'true' : 'false'}
            aria-required={required ? 'true' : 'false'}
            aria-describedby={
              error
                ? `${inputId}-error`
                : helperText
                ? `${inputId}-helper`
                : undefined
            }
            {...props}
          />
        ) : (
          <input
            id={inputId}
            name={name}
            type={type}
            className={`input ${error ? 'is-error' : ''} ${isChanged ? 'is-changed' : ''}`}
            style={{
              paddingLeft: LeftIcon ? '36px' : 'var(--space-3)',
              paddingRight: RightIcon ? '36px' : 'var(--space-3)',
            }}
            aria-invalid={error ? 'true' : 'false'}
            aria-required={required ? 'true' : 'false'}
            aria-describedby={
              error
                ? `${inputId}-error`
                : helperText
                ? `${inputId}-helper`
                : undefined
            }
            {...props}
          />
        )}

        {RightIcon && (
          <div
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-muted)',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <RightIcon className="w-4 h-4" />
          </div>
        )}
      </div>

      {error ? (
        <p id={`${inputId}-error`} className="error-message">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={`${inputId}-helper`} className="helper-text">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};

export default Input;
