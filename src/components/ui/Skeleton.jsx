import { classNames } from '../../utils/classNames.js';
import styles from './Skeleton.module.css';

/**
 * Restrained dark loading placeholder (no flashy shimmer).
 */
export function Skeleton({ width = '100%', height = 14, radius = 'sm', className, style }) {
  return (
    <span
      className={classNames(styles.skeleton, radius === 'md' && styles.radiusMd, className)}
      style={{ width, height, ...style }}
      aria-hidden="true"
    />
  );
}
