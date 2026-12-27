import { classNames } from '../../utils/classNames.js';
import styles from './PageHeader.module.css';

/**
 * Consistent page header across all workspace routes.
 */
export function PageHeader({ title, description, meta, actions, className }) {
  return (
    <div className={classNames(styles.header, className)}>
      <div className={styles.copy}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>{title}</h1>
          {meta}
        </div>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}
