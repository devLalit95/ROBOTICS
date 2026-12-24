import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  Search,
  Sun,
  Moon,
  User,
  LogOut,
  X,
  ChevronDown,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

/**
 * Topbar component conforming to design.md §15
 * Height 64px, search bar, notification bell, theme toggle, user avatar menu
 */
const Topbar = ({ title, onOpenMobile, isSidebarCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, role, logout } = useAuth();
  const { toggleTheme, isDark } = useTheme();

  const [searchQuery, setSearchQuery] = useState('');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  // Close user menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close menu on route change and Escape key
  useEffect(() => {
    setIsUserMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isUserMenuOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsUserMenuOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isUserMenuOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const term = searchQuery.trim();
    if (!term) return;
    const base = role === 'ADMIN' ? '/admin/scholarships' : '/scholarships';
    navigate(`${base}?q=${encodeURIComponent(term)}`);
  };

  return (
    <header
      className="app-topbar"
      style={{
        height: 'var(--topbar-height, 64px)',
        backgroundColor: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 var(--container-padding-desktop, 32px)',
        position: 'sticky',
        top: 0,
        zIndex: 'var(--z-sticky, 1000)',
      }}
    >
      {/* Left: Mobile trigger & Page title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4, 16px)' }}>
        <button
          onClick={onOpenMobile}
          className="btn-icon show-mobile"
          aria-label="Open navigation menu"
          style={{ display: 'none' }}
        >
          <Menu className="w-5 h-5 text-secondary" />
        </button>

        <h1 className="text-h3 font-semibold text-primary" style={{ whiteSpace: 'nowrap' }}>
          {title || 'Dashboard'}
        </h1>
      </div>

      {/* Center: Global Search Bar (§11) */}
      <div style={{ flex: '1', maxWidth: '440px', margin: '0 var(--space-6, 24px)' }} className="hidden-mobile">
        <form onSubmit={handleSearchSubmit} style={{ position: 'relative', width: '100%' }}>
          <div
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-muted)',
              pointerEvents: 'none',
              display: 'flex',
            }}
          >
            <Search className="w-4 h-4" />
          </div>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={role === 'ADMIN' ? 'Search scholarship versions...' : 'Search scholarships, rules, or questions...'}
            style={{
              width: '100%',
              height: '36px',
              backgroundColor: 'var(--color-surface-sunken)',
              border: '1px solid transparent',
              borderRadius: 'var(--radius-sm, 4px)',
              padding: '0 32px 0 36px',
              fontSize: 'var(--font-size-body-sm, 0.8125rem)',
              color: 'var(--color-text-primary)',
              outline: 'none',
              transition: 'border-color var(--transition-fast)',
            }}
            onFocus={(e) => (e.target.style.borderColor = 'var(--color-primary)')}
            onBlur={(e) => (e.target.style.borderColor = 'transparent')}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={{
                position: 'absolute',
                right: '8px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-text-muted)',
                cursor: 'pointer',
              }}
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </form>
      </div>

      {/* Right Controls: Theme Toggle, User Menu */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2, 8px)' }}>
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="btn-icon btn-icon-sm"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun className="w-4 h-4 text-warning" /> : <Moon className="w-4 h-4 text-secondary" />}
        </button>

        {/* User Avatar & Dropdown */}
        <div style={{ position: 'relative' }} ref={userMenuRef}>
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 6px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: isUserMenuOpen ? 'var(--color-surface-sunken)' : 'transparent',
              cursor: 'pointer',
            }}
            aria-expanded={isUserMenuOpen}
            aria-haspopup="menu"
            aria-label="Account menu"
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--color-primary-tint)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
                fontSize: '0.8125rem',
              }}
            >
              {user?.name ? user.name.charAt(0) : 'U'}
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-muted" />
          </button>

          {isUserMenuOpen && (
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: 'calc(100% + 8px)',
                width: '240px',
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-md)',
                zIndex: 'var(--z-modal, 1300)',
                padding: 'var(--space-2, 8px) 0',
                animation: 'scaleUp var(--transition-fast) ease',
              }}
              role="menu"
            >
              <div style={{ padding: 'var(--space-2, 8px) var(--space-4, 16px)', borderBottom: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                  {user?.name || 'User'}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                  {user?.email}
                </div>
                <div style={{ marginTop: '6px' }}>
                  <span
                    style={{
                      fontSize: '0.6875rem',
                      fontWeight: 600,
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-pill)',
                      backgroundColor: role === 'ADMIN' ? 'var(--color-warning-tint)' : 'var(--color-success-tint)',
                      color: role === 'ADMIN' ? 'var(--color-warning)' : 'var(--color-success)',
                    }}
                  >
                    Role: {role}
                  </span>
                </div>
              </div>

              <div style={{ padding: 'var(--space-1, 4px) 0' }}>
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    navigate('/profile');
                  }}
                  className="btn btn-ghost"
                  role="menuitem"
                  style={{
                    width: '100%',
                    justifyContent: 'flex-start',
                    padding: '8px 16px',
                    fontSize: '0.8125rem',
                    height: '36px',
                  }}
                >
                  <User className="w-4 h-4 text-secondary" />
                  My Profile
                </button>

                {role === 'ADMIN' && (
                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      navigate('/admin/dashboard');
                    }}
                    className="btn btn-ghost"
                    role="menuitem"
                    style={{
                      width: '100%',
                      justifyContent: 'flex-start',
                      padding: '8px 16px',
                      fontSize: '0.8125rem',
                      height: '36px',
                    }}
                  >
                    <ShieldCheck className="w-4 h-4 text-secondary" />
                    Admin Portal
                  </button>
                )}
              </div>

              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '4px' }}>
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    logout();
                    navigate('/login');
                  }}
                  className="btn btn-ghost"
                  role="menuitem"
                  style={{
                    width: '100%',
                    justifyContent: 'flex-start',
                    padding: '8px 16px',
                    fontSize: '0.8125rem',
                    height: '36px',
                    color: 'var(--color-error)',
                  }}
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
