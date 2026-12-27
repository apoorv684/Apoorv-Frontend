import { Skeleton } from '../../components/ui/index.js';
import styles from './RouteScaffold.module.css';

/**
 * Lightweight charcoal skeleton fallback rendered inside AppShell while
 * lazy-loaded route chunks resolve.
 */
export function RouteFallback() {
  return (
    <div className={styles.section} role="status" aria-label="Loading view">
      <Skeleton width="220px" height={26} />
      <Skeleton width="420px" height={14} />
      <div className={styles.statGrid}>
        <Skeleton height={92} radius="md" />
        <Skeleton height={92} radius="md" />
        <Skeleton height={92} radius="md" />
        <Skeleton height={92} radius="md" />
      </div>
      <Skeleton height={220} radius="md" />
    </div>
  );
}
