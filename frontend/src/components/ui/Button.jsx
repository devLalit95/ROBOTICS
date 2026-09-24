import React from 'react';

/**
 * Button component compliant with design.md §10
 * Variants: primary, secondary, outline, ghost, destructive, success, link, icon
 * Sizes: small (32px), medium (40px), large (48px)
 */
const Button = ({
  children,
  variant = 'primary',
  size = 'medium',
  type = 'button',
  disabled = false,
  loading = false,
  className = '',
  icon: Icon,
  iconPosition = 'left',
  onClick,
  ...props
}) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'secondary':
        return 'btn-secondary';
      case 'outline':
        return 'btn-outline';
      case 'ghost':
        return 'btn-ghost';
      case 'destructive':
        return 'btn-destructive';
      case 'success':
        return 'btn-success';
      case 'link':
        return 'btn-link';
      case 'icon':
        return size === 'small' ? 'btn-icon btn-icon-sm' : 'btn-icon';
      case 'primary':
      default:
        return 'btn-primary';
    }
  };

  const getSizeClass = () => {
    if (variant === 'link' || variant === 'icon') return '';
    switch (size) {
      case 'small':
        return 'btn-sm';
      case 'large':
        return 'btn-lg';
      case 'medium':
      default:
        return 'btn-md';
    }
  };

  return (
    <button
      type={type}
      className={`btn ${getVariantClass()} ${getSizeClass()} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
      aria-disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <span className={`spinner ${variant === 'primary' || variant === 'destructive' || variant === 'success' ? '' : 'spinner-primary'}`} />
          {children && <span>{children}</span>}
        </span>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 flex-shrink-0" />}
          {children && <span>{children}</span>}
          {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 flex-shrink-0" />}
        </>
      )}
    </button>
  );
};

export default Button;
