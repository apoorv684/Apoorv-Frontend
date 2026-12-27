import { Inbox } from 'lucide-react';
import { classNames } from '../../utils/classNames.js';
import styles from './EmptyState.module.css';

/**
 * Clean empty-state panel with restrained icon, title, copy, and optional action.
 */
export function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description,
  action,
  compact = false,
  className,
}) {
  return (
    <div className={classNames(styles.empty, compact && styles.compact, className)}>
      <span className={styles.iconWrap} aria-hidden="true">
        <Icon size={18} strokeWidth={1.5} />
      </span>
      <div className={styles.copy}>
        <h3 className={styles.title}>{title}</h3>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
