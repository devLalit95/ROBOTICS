import React from 'react';

const Input = ({ 
  label, 
  error, 
  helperText, 
  required = false, 
  leftIcon,
  className = '', 
  ...props 
}) => {
  const baseStyles = 'h-10 border rounded-sm bg-surface text-text-primary transition-colors duration-120';
  const normalStyles = 'border-border focus:border-primary focus:outline-none';
  const errorStyles = 'border-error focus:border-error focus:outline-none';
  const disabledStyles = 'bg-surface-sunken text-text-muted cursor-not-allowed';
  
  const inputStyles = `
    ${baseStyles}
    ${error ? errorStyles : normalStyles}
    ${props.disabled ? disabledStyles : ''}
    ${leftIcon ? 'pl-10' : 'px-3'}
    ${className}
  `;
  
  return (
    <div className="flex flex-col">
      {label && (
        <label className="text-label mb-2 text-text-primary">
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-muted">
            {leftIcon}
          </div>
        )}
        <input
          className={inputStyles}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${props.id || props.name}-error` : helperText ? `${props.id || props.name}-helper` : undefined}
          {...props}
        />
      </div>
      {error && (
        <p id={`${props.id || props.name}-error`} className="error-message flex items-center gap-1">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={`${props.id || props.name}-helper`} className="helper-text">
          {helperText}
        </p>
      )}
    </div>
  );
};

export default Input;
