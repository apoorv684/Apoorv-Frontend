import { ChevronDown } from 'lucide-react';
import { classNames } from '../../utils/classNames.js';
import styles from './Select.module.css';

/**
 * Compact dark filter select backed by native <select> for full accessibility.
 */
export function Select({ value, onChange, options = [], ariaLabel, className }) {
  return (
    <div className={classNames(styles.wrapper, className)}>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={ariaLabel}
        className={styles.select}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown size={13} strokeWidth={1.5} className={styles.chevron} aria-hidden="true" />
    </div>
  );
}
