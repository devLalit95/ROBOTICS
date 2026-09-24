import React from 'react';

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'medium', 
  disabled = false, 
  loading = false, 
  className = '', 
  ...props 
}) => {
  const baseStyles = 'font-semibold rounded-md transition-all duration-120 ease-in-out cursor-pointer border-none';
  
  const variantStyles = {
    primary: 'bg-primary text-white hover:bg-primary-hover active:bg-primary-active disabled:bg-primary-disabled',
    secondary: 'bg-surface-sunken text-text-primary hover:bg-gray-200',
    outline: 'bg-transparent text-primary border border-primary hover:bg-primary-tint',
    ghost: 'bg-transparent text-text-secondary hover:bg-surface-sunken',
    destructive: 'bg-error text-white hover:bg-red-700',
  };
  
  const sizeStyles = {
    small: 'h-8 px-3 text-sm',
    medium: 'h-10 px-4 text-button',
    large: 'h-12 px-5 text-base',
  };
  
  const loadingStyles = loading ? 'opacity-75 cursor-not-allowed relative' : '';
  
  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${loadingStyles} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </span>
      )}
      <span className={loading ? 'invisible' : ''}>{children}</span>
    </button>
  );
};

export default Button;
