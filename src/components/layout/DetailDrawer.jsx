import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useKeyboardShortcut } from '../../hooks/useKeyboardShortcut.js';
import { classNames } from '../../utils/classNames.js';
import { Button } from '../ui/Button.jsx';
import styles from './DetailDrawer.module.css';

/**
 * Right-hand inspector drawer (Linear/Sentry style).
 * Closes via Escape key, backdrop click, and its explicit close button.
 */
export function DetailDrawer({
  open,
  onClose,
  title,
  subtitle,
  badge,
  footer,
  width,
  children,
}) {
  useKeyboardShortcut('Escape', () => onClose?.(), open);

  useEffect(() => {
    if (!open || typeof document === 'undefined') {
      return undefined;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <div className={styles.root}>
      <div
        className={styles.backdrop}
        onClick={onClose}
        data-testid="drawer-backdrop"
        aria-hidden="true"
      />

      <aside
        className={classNames(styles.drawer)}
        style={width ? { width } : undefined}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : 'Details drawer'}
      >
        <header className={styles.header}>
          <div className={styles.heading}>
            <div className={styles.titleRow}>
              <h2 className={styles.title}>{title}</h2>
              {badge}
            </div>
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            onClick={onClose}
            aria-label="Close drawer"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </Button>
        </header>

        <div className={styles.body}>{children}</div>

        {footer && <footer className={styles.footer}>{footer}</footer>}
      </aside>
    </div>
  );
}
