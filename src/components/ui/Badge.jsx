import { classNames } from '../../utils/classNames.js';
import { StatusDot } from './StatusDot.jsx';
import styles from './Badge.module.css';

const VARIANT_CLASS = {
  neutral: styles.neutral,
  info: styles.info,
  success: styles.success,
  warning: styles.warning,
  danger: styles.danger,
  auto: styles.success,
  review: styles.warning,
  suppressed: styles.neutral,
  approved: styles.info,
  rejected: styles.danger,
  added: styles.success,
  removed: styles.danger,
  type_changed: styles.warning,
  unsupported: styles.neutral,
};

/**
 * Compact monospace-friendly status / type badge.
 * Supports semantic variants, threshold statuses (auto/review/suppressed),
 * backend human-review statuses (approved/rejected), and schema change types.
 */
export function Badge({
  variant = 'neutral',
  dot = false,
  mono = true,
  title,
  className,
  children,
}) {
  return (
    <span
      title={title}
      className={classNames(
        styles.badge,
        mono && styles.mono,
        VARIANT_CLASS[variant] ?? styles.neutral,
        className,
      )}
    >
      {dot && <StatusDot tone={variant} />}
      <span>{children}</span>
    </span>
  );
}
