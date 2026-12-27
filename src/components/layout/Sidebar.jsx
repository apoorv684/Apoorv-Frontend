import { NavLink } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { ENV } from '../../config/env.js';
import { NAV_ITEMS } from '../../config/navigation.js';
import { classNames } from '../../utils/classNames.js';
import { StatusDot } from '../ui/StatusDot.jsx';
import styles from './Sidebar.module.css';

function BrandMark() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      className={styles.brandIcon}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="14" height="14" rx="3.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5.5 9H12.5M9.5 6L12.5 9L9.5 12" stroke="var(--accent)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Persistent left navigation rail on desktop (collapsible to 56px) and
 * slide-over navigation drawer on viewports < 1024px.
 */
export function Sidebar({
  collapsed = false,
  onToggleCollapse,
  isMobile = false,
  mobileOpen = false,
  onCloseMobile,
}) {
  return (
    <>
      {isMobile && mobileOpen && (
        <div
          className={styles.backdrop}
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={classNames(
          styles.sidebar,
          !isMobile && collapsed && styles.collapsed,
          isMobile && styles.mobileSidebar,
          isMobile && mobileOpen && styles.mobileOpen,
        )}
        aria-label="Primary navigation"
      >
        <div className={styles.header}>
          <div className={styles.brand}>
            <BrandMark />
            {(!collapsed || isMobile) && (
              <div className={styles.brandText}>
                <span className={styles.brandName}>Contract Engine</span>
                <span className={styles.brandSub}>API Schema &amp; Mapping</span>
              </div>
            )}
          </div>

          {isMobile && (
            <button
              type="button"
              className={styles.iconBtn}
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          )}
        </div>

        <nav className={styles.nav}>
          {(!collapsed || isMobile) && <span className={styles.sectionLabel}>Workspace</span>}
          <ul className={styles.navList}>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id}>
                  <NavLink
                    to={item.path}
                    end={item.end}
                    title={collapsed && !isMobile ? item.label : undefined}
                    onClick={isMobile ? onCloseMobile : undefined}
                    className={({ isActive }) =>
                      classNames(styles.navLink, isActive && styles.navLinkActive)
                    }
                  >
                    <Icon size={16} strokeWidth={1.5} className={styles.navIcon} aria-hidden="true" />
                    {(!collapsed || isMobile) && <span className={styles.navLabel}>{item.label}</span>}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.footer}>
          <div
            className={classNames(styles.envCard, collapsed && !isMobile && styles.envCardCollapsed)}
            title={
              ENV.isMockMode
                ? 'Running with local mock adapter — FastAPI endpoints are not connected yet.'
                : 'Configured for API mode.'
            }
          >
            <StatusDot tone={ENV.isMockMode ? 'warning' : 'info'} />
            {(!collapsed || isMobile) && (
              <div className={styles.envCopy}>
                <span className={styles.envTitle}>
                  {ENV.isMockMode ? 'mock_mode' : 'api_mode'}
                </span>
                <span className={styles.envSub}>
                  {ENV.isMockMode ? 'FastAPI pending' : 'Adapter active'}
                </span>
              </div>
            )}
          </div>

          {!isMobile && (
            <button
              type="button"
              className={styles.collapseBtn}
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <PanelLeftOpen size={15} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <>
                  <PanelLeftClose size={15} strokeWidth={1.5} aria-hidden="true" />
                  <span>Collapse</span>
                </>
              )}
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
