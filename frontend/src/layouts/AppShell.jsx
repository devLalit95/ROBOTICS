import React, { useState } from 'react';
import Sidebar from '../components/navigation/Sidebar';
import Topbar from '../components/navigation/Topbar';

/**
 * AppShell layout conforming to design.md §6 and §15
 */
const AppShell = ({ title, fullWidth = false, children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const sidebarWidth = isCollapsed ? '72px' : '264px';

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-background)',
        display: 'flex',
      }}
    >
      {/* Sidebar */}
      <Sidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Body Area */}
      <div
        className="app-body"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          marginLeft: sidebarWidth,
          transition: 'margin-left var(--transition-normal, 200ms ease)',
        }}
      >
        <Topbar
          title={title}
          onOpenMobile={() => setIsMobileOpen(true)}
          isSidebarCollapsed={isCollapsed}
        />

        <main
          role="main"
          style={{
            flex: 1,
            padding: 'var(--space-6, 24px) 0',
          }}
        >
          <div
            className={fullWidth ? '' : 'app-container'}
            style={{
              paddingLeft: fullWidth ? 'var(--space-6, 24px)' : undefined,
              paddingRight: fullWidth ? 'var(--space-6, 24px)' : undefined,
            }}
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AppShell;
