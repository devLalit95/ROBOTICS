import React from 'react';
import { Check, Clock, AlertCircle, Circle } from 'lucide-react';

/**
 * ApplicationTimeline component conforming to design.md §20-27
 * Vertical stepper: completed steps filled --color-success, current outlined --color-primary, upcoming --color-border-strong
 */
const ApplicationTimeline = ({ steps = [] }) => {
  return (
    <div style={{ position: 'relative', paddingLeft: 'var(--space-2, 8px)' }}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const status = step.status || 'upcoming'; // completed, current, upcoming, failed

        let iconColor = 'var(--color-border-strong)';
        let bgColor = 'var(--color-surface)';
        let textColor = 'var(--color-text-muted)';
        let lineClass = 'var(--color-border)';

        if (status === 'completed') {
          iconColor = '#FFFFFF';
          bgColor = 'var(--color-success)';
          textColor = 'var(--color-text-primary)';
          lineClass = 'var(--color-success)';
        } else if (status === 'current') {
          iconColor = 'var(--color-primary)';
          bgColor = 'var(--color-primary-tint)';
          textColor = 'var(--color-primary)';
        } else if (status === 'failed') {
          iconColor = '#FFFFFF';
          bgColor = 'var(--color-error)';
          textColor = 'var(--color-error)';
        }

        return (
          <div key={index} style={{ position: 'relative', display: 'flex', gap: 'var(--space-4, 16px)', paddingBottom: isLast ? 0 : 'var(--space-6, 24px)' }}>
            {/* Step Icon & Connecting Line */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: bgColor,
                  border: status === 'current' ? '2px solid var(--color-primary)' : 'none',
                  color: iconColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  zIndex: 2,
                }}
              >
                {status === 'completed' && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                {status === 'current' && <Clock className="w-3.5 h-3.5" />}
                {status === 'failed' && <AlertCircle className="w-3.5 h-3.5" />}
                {status === 'upcoming' && (
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-border-strong)' }} />
                )}
              </div>

              {!isLast && (
                <div
                  style={{
                    position: 'absolute',
                    top: '28px',
                    bottom: 0,
                    width: '2px',
                    backgroundColor: lineClass,
                    zIndex: 1,
                  }}
                />
              )}
            </div>

            {/* Step Content */}
            <div style={{ flex: 1, paddingTop: '2px' }}>
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-body-sm font-semibold" style={{ color: textColor }}>
                  {step.title}
                </h4>
                {step.timestamp && (
                  <span className="text-caption text-muted">{step.timestamp}</span>
                )}
              </div>

              {step.description && (
                <p className="text-body-sm text-secondary mt-1">
                  {step.description}
                </p>
              )}

              {step.actor && (
                <div className="text-caption text-muted mt-1">
                  Handled by: <span className="font-medium text-secondary">{step.actor}</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ApplicationTimeline;
