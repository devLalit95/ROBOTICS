import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Bookmark,
  CheckCircle2,
  SlidersHorizontal,
  Sparkles,
  FileText,
  FolderOpen,
  User,
  Bell,
  Settings,
  Award,
  CheckSquare,
  Database,
  Users,
  Bot,
  ClipboardList,
  ChevronLeft,
  LogOut,
  Repeat
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/**
 * Sidebar component conforming to design.md §6 and §15
 * Persistent 264px on desktop, collapsible to 72px on tablet, drawer on mobile
 */
const Sidebar = ({ isCollapsed, onToggleCollapse, isMobileOpen, onCloseMobile }) => {
  const { user, role, switchRole, logout } = useAuth();
  const location = useLocation();

  const studentGroups = [
    {
      title: 'Scholarship Discovery',
      items: [
        { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { label: 'Browse Scholarships', path: '/scholarships', icon: BookOpen },
        { label: 'Recommendations', path: '/recommendations', icon: CheckCircle2 },
        { label: 'Saved Scholarships', path: '/saved', icon: Bookmark },
        { label: 'Eligibility Checker', path: '/eligibility', icon: CheckCircle2 },
        { label: 'What-If Simulator', path: '/simulator', icon: SlidersHorizontal },
        { label: 'AI Assistant', path: '/assistant', icon: Sparkles, badge: 'AI' },
      ],
    },
    {
      title: 'Applications & Docs',
      items: [
        { label: 'My Applications', path: '/applications', icon: FileText },
        { label: 'My Documents', path: '/documents', icon: FolderOpen },
      ],
    },
    {
      title: 'Account',
      items: [
        { label: 'Student Profile', path: '/profile', icon: User },
        { label: 'Notifications', path: '/notifications', icon: Bell },
        { label: 'Settings', path: '/settings', icon: Settings },
      ],
    },
  ];

  const adminGroups = [
    {
      title: 'Administration',
      items: [
        { label: 'Admin Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
        { label: 'Scholarship Schemes', path: '/admin/scholarships', icon: Award },
        { label: 'Eligibility Rules', path: '/admin/rules', icon: CheckSquare },
        { label: 'RAG Knowledge Base', path: '/admin/documents', icon: Database, badge: 'RAG' },
      ],
    },
    {
      title: 'Management & RPA',
      items: [
        { label: 'Student Management', path: '/admin/students', icon: Users },
        { label: 'RPA Automation', path: '/admin/rpa', icon: Bot, badge: 'UiPath' },
        { label: 'System Audit Logs', path: '/admin/audit', icon: ClipboardList },
      ],
    },
    {
      title: 'System',
      items: [
        { label: 'Settings', path: '/settings', icon: Settings },
      ],
    },
  ];

  const navGroups = role === 'ADMIN' ? adminGroups : studentGroups;

  const sidebarContent = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: 'var(--color-surface)',
        borderRight: '1px solid var(--color-border)',
        width: isCollapsed ? 'var(--sidebar-width-collapsed, 72px)' : 'var(--sidebar-width, 264px)',
        transition: 'width var(--transition-normal, 200ms ease)',
        overflowX: 'hidden',
      }}
    >
      {/* Brand Header */}
      <div
        style={{
          height: 'var(--topbar-height, 64px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
          padding: isCollapsed ? '0' : '0 var(--space-5, 20px)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <NavLink
          to={role === 'ADMIN' ? '/admin/dashboard' : '/dashboard'}
          style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2, 8px)', textDecoration: 'none' }}
        >
          {/* Geometric mark: book & checkmark motif */}
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-sm, 4px)',
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <CheckCircle2 className="w-5 h-5" />
          </div>
          {!isCollapsed && (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '1.125rem', lineHeight: '1.2' }}>
                <strong style={{ color: 'var(--color-primary)', fontWeight: '700' }}>Scholar</strong>
                <span style={{ color: 'var(--color-text-primary)', fontWeight: '500' }}>Assist</span>
              </span>
              <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-muted)', letterSpacing: '0.02em' }}>
                {role === 'ADMIN' ? 'Admin Portal' : 'Student Assistant'}
              </span>
            </div>
          )}
        </NavLink>

        {!isCollapsed && onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="btn-icon btn-icon-sm"
            aria-label="Collapse sidebar"
            style={{ color: 'var(--color-text-muted)' }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Role Switcher banner for evaluators */}
      {!isCollapsed ? (
        <div style={{ padding: 'var(--space-3, 12px) var(--space-4, 16px)', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-sunken)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Active View: {role}
            </span>
            <button
              onClick={() => switchRole(role === 'ADMIN' ? 'STUDENT' : 'ADMIN')}
              className="btn-link"
              style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-primary)', fontWeight: 600 }}
              title="Toggle between Student and Admin perspective"
            >
              <Repeat className="w-3 h-3" />
              Switch to {role === 'ADMIN' ? 'Student' : 'Admin'}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ padding: '8px 0', display: 'flex', justifyContent: 'center', borderBottom: '1px solid var(--color-border)' }}>
          <button
            onClick={() => switchRole(role === 'ADMIN' ? 'STUDENT' : 'ADMIN')}
            className="btn-icon btn-icon-sm"
            title={`Switch to ${role === 'ADMIN' ? 'Student' : 'Admin'} mode`}
          >
            <Repeat className="w-4 h-4 text-brand" />
          </button>
        </div>
      )}

      {/* Navigation Links */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-3, 12px) 0' }}>
        {navGroups.map((group, groupIdx) => (
          <div key={groupIdx} style={{ marginBottom: 'var(--space-5, 20px)' }}>
            {!isCollapsed && (
              <div
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  color: 'var(--color-text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  padding: 'var(--space-1, 4px) var(--space-5, 20px)',
                  marginBottom: 'var(--space-1, 4px)',
                }}
              >
                {group.title}
              </div>
            )}

            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path));

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onCloseMobile}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-3, 12px)',
                    padding: isCollapsed ? '10px 0' : '9px var(--space-5, 20px)',
                    justifyContent: isCollapsed ? 'center' : 'flex-start',
                    color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                    backgroundColor: isActive ? 'var(--color-primary-tint)' : 'transparent',
                    borderLeft: isActive ? '3px solid var(--color-primary)' : '3px solid transparent',
                    textDecoration: 'none',
                    fontSize: 'var(--font-size-body-sm, 0.8125rem)',
                    fontWeight: isActive ? 600 : 500,
                    transition: 'all var(--transition-fast, 120ms ease)',
                  }}
                  title={isCollapsed ? item.label : undefined}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" style={{ color: isActive ? 'var(--color-primary)' : 'inherit' }} />
                  {!isCollapsed && (
                    <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.label}
                    </span>
                  )}
                  {!isCollapsed && item.badge && (
                    <span
                      style={{
                        fontSize: '0.625rem',
                        fontWeight: 700,
                        padding: '1px 6px',
                        borderRadius: 'var(--radius-pill)',
                        backgroundColor: item.badge === 'AI' ? 'var(--color-ai-tint)' : item.badge === 'UiPath' ? 'var(--color-warning-tint)' : 'var(--color-info-tint)',
                        color: item.badge === 'AI' ? 'var(--color-ai)' : item.badge === 'UiPath' ? 'var(--color-warning)' : 'var(--color-info)',
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </div>

      {/* User Footer Card */}
      <div
        style={{
          padding: isCollapsed ? '12px 0' : 'var(--space-4, 16px)',
          borderTop: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-surface)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
        }}
      >
        {!isCollapsed ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3, 12px)', overflow: 'hidden' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--color-primary-tint)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
                fontSize: '0.875rem',
                flexShrink: 0,
              }}
            >
              {user?.name ? user.name.charAt(0) : 'U'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-primary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {user?.name || 'User'}
              </div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {user?.email || 'user@example.com'}
              </div>
            </div>
          </div>
        ) : (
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
            title={user?.name}
          >
            {user?.name ? user.name.charAt(0) : 'U'}
          </div>
        )}

        {!isCollapsed && (
          <button
            onClick={logout}
            className="btn-icon btn-icon-sm"
            aria-label="Logout"
            title="Log out"
            style={{ color: 'var(--color-text-muted)' }}
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop/Tablet persistent sidebar */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 'var(--z-sticky, 1100)',
          display: 'block',
        }}
        className="hidden-mobile"
      >
        {sidebarContent}
      </aside>

      {/* Mobile Slide-in Drawer */}
      {isMobileOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'var(--color-overlay)',
            zIndex: 'var(--z-drawer, 1200)',
            display: 'flex',
          }}
          onClick={onCloseMobile}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ height: '100%' }}>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
