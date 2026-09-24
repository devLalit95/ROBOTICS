import React from 'react';
import { AlertCircle } from 'lucide-react';

/**
 * Select component compliant with design.md §11
 */
const Select = ({
  id,
  name,
  label,
  value,
  onChange,
  options = [],
  error,
  helperText,
  required = false,
  isChanged = false,
  placeholder = 'Select an option',
  className = '',
  ...props
}) => {
  const selectId = id || name;

  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label htmlFor={selectId} className="form-label">
          {label}
          {required && <span className="required" aria-hidden="true">*</span>}
        </label>
      )}

      <select
        id={selectId}
        name={name}
        value={value}
        onChange={onChange}
        className={`select ${error ? 'is-error' : ''} ${isChanged ? 'is-changed' : ''}`}
        aria-invalid={error ? 'true' : 'false'}
        aria-required={required ? 'true' : 'false'}
        aria-describedby={
          error
            ? `${selectId}-error`
            : helperText
            ? `${selectId}-helper`
            : undefined
        }
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => {
          const val = typeof opt === 'object' ? opt.value : opt;
          const lbl = typeof opt === 'object' ? opt.label : opt;
          return (
            <option key={val} value={val}>
              {lbl}
            </option>
          );
        })}
      </select>

      {error ? (
        <p id={`${selectId}-error`} className="error-message">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={`${selectId}-helper`} className="helper-text">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};

export default Select;
