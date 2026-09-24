import React from 'react';
import { AlertCircle, CheckCircle2, AlertTriangle, Info, Sparkles, X } from 'lucide-react';

/**
 * InlineAlert component conforming to design.md §17
 * Types: info, success, warning, error, ai
 */
const InlineAlert = ({
  type = 'info',
  title,
  children,
  onDismiss,
  className = '',
}) => {
  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-error flex-shrink-0" />;
      case 'ai':
        return <Sparkles className="w-5 h-5 text-ai flex-shrink-0" />;
      case 'info':
      default:
        return <Info className="w-5 h-5 text-info flex-shrink-0" />;
    }
  };

  return (
    <div className={`inline-alert inline-alert--${type} ${className}`} role="alert">
      {getIcon()}
      <div className="flex-1">
        {title && <div className="font-semibold text-primary mb-0.5">{title}</div>}
        <div className="text-body-sm text-secondary">{children}</div>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="btn-icon btn-icon-sm text-muted hover:text-primary cursor-pointer p-0"
          aria-label="Dismiss alert"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default InlineAlert;
