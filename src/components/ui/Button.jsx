import { classNames } from '../../utils/classNames.js';
import styles from './Button.module.css';

const VARIANT_CLASS = {
  primary: styles.primary,
  secondary: styles.secondary,
  ghost: styles.ghost,
  danger: styles.danger,
};

const SIZE_CLASS = {
  sm: styles.sm,
  md: styles.md,
};

/**
 * Reusable flat bordered button primitive.
 */
export function Button({
  type = 'button',
  variant = 'secondary',
  size = 'md',
  iconOnly = false,
  className,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={classNames(
        styles.button,
        VARIANT_CLASS[variant] ?? styles.secondary,
        SIZE_CLASS[size] ?? styles.md,
        iconOnly && styles.iconOnly,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
