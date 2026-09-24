import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, Sparkles, X } from 'lucide-react';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(({ title, message, type = 'info', duration = 5000, action }) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    const newToast = { id, title, message, type, action };
    
    setToasts((prev) => [...prev, newToast]);

    if (type !== 'error' && duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
    return id;
  }, [removeToast]);

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-error flex-shrink-0" />;
      case 'ai':
        return <Sparkles className="w-5 h-5 text-ai flex-shrink-0" />;
      default:
        return <Info className="w-5 h-5 text-info flex-shrink-0" />;
    }
  };

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div className="toast-container" role="region" aria-live="polite" aria-label="Notifications">
        {toasts.map((t) => (
          <div key={t.id} className="toast" style={{ borderLeft: `3px solid var(--color-${t.type === 'ai' ? 'ai' : t.type === 'error' ? 'error' : t.type === 'warning' ? 'warning' : t.type === 'success' ? 'success' : 'primary'})` }}>
            {getIcon(t.type)}
            <div className="flex-1">
              {t.title && <div className="text-body-sm font-semibold text-text-primary mb-1">{t.title}</div>}
              <div className="text-caption text-text-secondary">{t.message}</div>
              {t.action && (
                <button
                  onClick={() => {
                    t.action.onClick();
                    removeToast(t.id);
                  }}
                  className="text-caption text-brand font-semibold mt-1 hover:underline cursor-pointer"
                >
                  {t.action.label}
                </button>
              )}
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="text-text-muted hover:text-text-primary cursor-pointer p-1"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};

export default ToastContext;
