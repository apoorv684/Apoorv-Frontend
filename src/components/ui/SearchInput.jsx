import { Search, X } from 'lucide-react';
import { classNames } from '../../utils/classNames.js';
import styles from './SearchInput.module.css';

/**
 * Compact dark inline search field with clear button.
 */
export function SearchInput({
  value,
  onChange,
  placeholder = 'Filter…',
  ariaLabel = 'Search',
  className,
}) {
  return (
    <div className={classNames(styles.wrapper, className)}>
      <Search size={14} strokeWidth={1.5} className={styles.icon} aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={styles.input}
      />
      {value && (
        <button
          type="button"
          className={styles.clearBtn}
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={13} strokeWidth={1.5} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
