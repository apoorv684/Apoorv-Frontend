import { classNames } from '../../utils/classNames.js';
import styles from './Tabs.module.css';

/**
 * Minimal hairline underline tab bar.
 *
 * items: Array<{ id: string, label: string, count?: number }>
 */
export function Tabs({ items = [], activeId, onChange, ariaLabel = 'View tabs', className }) {
  return (
    <div className={classNames(styles.tabList, className)} role="tablist" aria-label={ariaLabel}>
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={classNames(styles.tab, isActive && styles.active)}
          >
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span className={classNames(styles.count, isActive && styles.countActive)}>
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
