import { classNames } from '../../utils/classNames.js';
import styles from './StatusDot.module.css';

const TONE_CLASS = {
  neutral: styles.neutral,
  success: styles.success,
  warning: styles.warning,
  danger: styles.danger,
  info: styles.info,
  auto: styles.success,
  review: styles.warning,
  suppressed: styles.neutral,
  approved: styles.info,
  rejected: styles.danger,
};

/**
 * Static 6px semantic indicator dot (zero pulsing/glow effects).
 */
export function StatusDot({ tone = 'neutral', size = 'sm', label, className }) {
  return (
    <span
      className={classNames(
        styles.dot,
        TONE_CLASS[tone] ?? styles.neutral,
        size === 'md' && styles.md,
        className,
      )}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
