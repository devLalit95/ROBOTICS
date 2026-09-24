import React from 'react';
import { AlertCircle, X } from 'lucide-react';

const InlineError = ({ 
  message, 
  onDismiss, 
  variant = 'error',
  className = '' 
}) => {
  const variantStyles = {
    error: 'bg-error-tint border-error text-error',
    warning: 'bg-warning-tint border-warning text-warning',
    info: 'bg-info-tint border-info text-info',
    success: 'bg-success-tint border-success text-success'
  };

  const iconColors = {
    error: 'text-error',
    warning: 'text-warning',
    info: 'text-info',
    success: 'text-success'
  };

  return (
    <div className={`p-3 border-l-3 rounded-sm flex items-start gap-2 ${variantStyles[variant]} ${className}`}>
      <AlertCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 ${iconColors[variant]}`} />
      <p className="text-body-sm flex-1">{message}</p>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="flex-shrink-0 hover:opacity-70 transition-opacity"
          aria-label="Dismiss"
        >
          <X className={`w-4 h-4 ${iconColors[variant]}`} />
        </button>
      )}
    </div>
  );
};

export default InlineError;