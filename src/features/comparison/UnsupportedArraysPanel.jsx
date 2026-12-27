import { AlertTriangle } from 'lucide-react';
import { Badge } from '../../components/ui/index.js';
import styles from './ComparisonsPage.module.css';

/**
 * Dedicated frontend inspection panel for JSON arrays.
 * Arrays are strictly unsupported by the current engine and are NEVER
 * inserted into the core `changes[]` array.
 */
export function UnsupportedArraysPanel({ arrays = [] }) {
  if (!arrays || arrays.length === 0) {
    return null;
  }

  return (
    <section className={styles.unsupportedPanel} aria-label="Unsupported JSON arrays">
      <div className={styles.unsupportedHeader}>
        <div className={styles.unsupportedTitle}>
          <AlertTriangle size={15} strokeWidth={1.75} className={styles.unsupportedIcon} aria-hidden="true" />
          <span>Unsupported JSON Arrays (Separate Inspection Metadata)</span>
        </div>
        <Badge variant="unsupported">{arrays.length} flagged</Badge>
      </div>

      <p className={styles.unsupportedCopy}>
        The current engine does not diff or map JSON arrays. These paths are surfaced separately
        during client-side payload inspection and are never emitted inside{' '}
        <code className="mono">changes[]</code>.
      </p>

      <div className={styles.unsupportedList}>
        {arrays.map((item) => (
          <div className={styles.unsupportedRow} key={item.field}>
            <span className={styles.monoPrimary}>{item.field}</span>
            <Badge variant="unsupported">{item.reason ?? 'arrays_unsupported'}</Badge>
          </div>
        ))}
      </div>
    </section>
  );
}
