import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  User,
  Settings,
  LogOut,
  X,
  Repeat,
  ShieldCheck,
  CheckCircle2,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

/**
 * Topbar component conforming to design.md §15
 * Height 64px, search bar, notification bell, theme toggle, user avatar menu
 */
const Topbar = ({ title, onOpenMobile, isSidebarCollapsed }) => {
  const navigate = useNavigate();
  const { user, role, switchRole, logout } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();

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

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/scholarships?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header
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
            placeholder="Search scholarships, rules, or questions..."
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

      {/* Right Controls: Role badge, Theme Toggle, Notification Bell, User Menu */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2, 8px)' }}>
        {/* Role perspective pill */}
        <button
          onClick={() => switchRole(role === 'ADMIN' ? 'STUDENT' : 'ADMIN')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px',
            borderRadius: 'var(--radius-pill)',
            backgroundColor: role === 'ADMIN' ? 'var(--color-warning-tint)' : 'var(--color-primary-tint)',
            color: role === 'ADMIN' ? 'var(--color-warning)' : 'var(--color-primary)',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer',
            border: 'none',
          }}
          title="Click to toggle between Student and Admin perspective"
        >
          <Repeat className="w-3.5 h-3.5" />
          <span>{role === 'ADMIN' ? 'Admin View' : 'Student View'}</span>
        </button>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="btn-icon btn-icon-sm"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun className="w-4 h-4 text-warning" /> : <Moon className="w-4 h-4 text-secondary" />}
        </button>

        {/* Notification Bell */}
        <button
          onClick={() => navigate('/notifications')}
          className="btn-icon btn-icon-sm"
          aria-label="Notifications"
          title="Notifications"
          style={{ position: 'relative' }}
        >
          <Bell className="w-4 h-4 text-secondary" />
          <span
            style={{
              position: 'absolute',
              top: '6px',
              right: '6px',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-warning)',
            }}
          />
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
            aria-haspopup="true"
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
                zIndex: 'var(--z-dropdown, 1000)',
                padding: 'var(--space-2, 8px) 0',
                animation: 'scaleUp var(--transition-fast) ease',
              }}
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
                  className="btn-ghost"
                  style={{
                    width: '100%',
                    justifyContent: 'flex-start',
                    padding: '8px 16px',
                    fontSize: '0.8125rem',
                    height: '36px',
                  }}
                >
                  <User className="w-4 h-4 mr-2 text-secondary" />
                  My Profile
                </button>

                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    navigate('/settings');
                  }}
                  className="btn-ghost"
                  style={{
                    width: '100%',
                    justifyContent: 'flex-start',
                    padding: '8px 16px',
                    fontSize: '0.8125rem',
                    height: '36px',
                  }}
                >
                  <Settings className="w-4 h-4 mr-2 text-secondary" />
                  Account Settings
                </button>

                <button
                  onClick={() => {
                    switchRole(role === 'ADMIN' ? 'STUDENT' : 'ADMIN');
                    setIsUserMenuOpen(false);
                  }}
                  className="btn-ghost"
                  style={{
                    width: '100%',
                    justifyContent: 'flex-start',
                    padding: '8px 16px',
                    fontSize: '0.8125rem',
                    height: '36px',
                    color: 'var(--color-primary)',
                  }}
                >
                  <Repeat className="w-4 h-4 mr-2" />
                  Switch to {role === 'ADMIN' ? 'Student' : 'Admin'} Mode
                </button>
              </div>

              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '4px' }}>
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    logout();
                    navigate('/login');
                  }}
                  className="btn-ghost"
                  style={{
                    width: '100%',
                    justifyContent: 'flex-start',
                    padding: '8px 16px',
                    fontSize: '0.8125rem',
                    height: '36px',
                    color: 'var(--color-error)',
                  }}
                >
                  <LogOut className="w-4 h-4 mr-2" />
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
