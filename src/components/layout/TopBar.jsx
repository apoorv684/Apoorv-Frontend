import { Menu } from 'lucide-react';
import { ENV } from '../../config/env.js';
import { Badge } from '../ui/Badge.jsx';
import styles from './TopBar.module.css';

/**
 * Sticky 48px workspace top bar with mobile drawer toggle, breadcrumb, and
 * honest data-source indicator.
 */
export function TopBar({ breadcrumb = 'Overview', isMobile = false, onOpenMobileMenu }) {
  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        {isMobile && (
          <button
            type="button"
            className={styles.menuBtn}
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
          >
            <Menu size={17} strokeWidth={1.5} aria-hidden="true" />
          </button>
        )}

        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <span className={styles.rootLabel}>Workspace</span>
          <span className={styles.separator} aria-hidden="true">
            /
          </span>
          <span className={styles.currentLabel}>{breadcrumb}</span>
        </nav>
      </div>

      <div className={styles.right}>
        <Badge
          variant={ENV.isMockMode ? 'warning' : 'info'}
          dot
          title={
            ENV.isMockMode
              ? 'Serving isolated mock datasets through the service layer. FastAPI is not connected yet.'
              : 'Using API adapter mode.'
          }
        >
          {ENV.isMockMode ? 'Mock Data' : 'API Mode'}
        </Badge>
      </div>
    </header>
  );
}
