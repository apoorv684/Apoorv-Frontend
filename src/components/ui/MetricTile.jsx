import { Link } from 'react-router-dom';
import { classNames } from '../../utils/classNames.js';
import { Skeleton } from './Skeleton.jsx';
import styles from './MetricTile.module.css';

const TONE_CLASS = {
  default: styles.toneDefault,
  success: styles.toneSuccess,
  warning: styles.toneWarning,
  danger: styles.toneDanger,
  info: styles.toneInfo,
};

/**
 * Flat bordered KPI tile with tabular mono metric value.
 */
export function MetricTile({
  label,
  value,
  sublabel,
  tone = 'default',
  isLoading = false,
  to,
  className,
}) {
  const content = (
    <>
      <span className={styles.label}>{label}</span>
      {isLoading ? (
        <Skeleton width={52} height={28} />
      ) : (
        <span className={classNames(styles.value, TONE_CLASS[tone] ?? styles.toneDefault)}>
          {value}
        </span>
      )}
      {sublabel && <span className={styles.sublabel}>{sublabel}</span>}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classNames(styles.tile, styles.interactive, className)}>
        {content}
      </Link>
    );
  }

  return <div className={classNames(styles.tile, className)}>{content}</div>;
}
