import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { getNavItemByPath } from '../../config/navigation.js';
import { useKeyboardShortcut } from '../../hooks/useKeyboardShortcut.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { classNames } from '../../utils/classNames.js';
import { Sidebar } from './Sidebar.jsx';
import { TopBar } from './TopBar.jsx';
import styles from './AppShell.module.css';

/**
 * Primary workspace layout shell wrapping all routed views.
 */
export function AppShell() {
  const { pathname } = useLocation();
  const isMobile = useMediaQuery('(max-width: 1023px)');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeItem = getNavItemByPath(pathname);

  useKeyboardShortcut('Escape', () => setMobileMenuOpen(false), isMobile && mobileMenuOpen);

  return (
    <div className={styles.shell}>
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((value) => !value)}
        isMobile={isMobile}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div
        className={classNames(
          styles.mainColumn,
          !isMobile && sidebarCollapsed && styles.mainColumnCollapsed,
        )}
      >
        <TopBar
          breadcrumb={activeItem?.breadcrumb ?? 'Not Found'}
          isMobile={isMobile}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className={styles.content}>
          <div className={styles.inner}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
