import { MetricTile } from '../../components/ui/index.js';
import styles from './ComparisonsPage.module.css';

/**
 * Displays counts for agreed core change types (added, removed, type_changed)
 * and keeps unsupported array count explicitly labeled as inspection metadata.
 */
export function DiffSummaryStrip({
  addedCount = 0,
  removedCount = 0,
  typeChangedCount = 0,
  unsupportedArrayCount = 0,
  isLoading = false,
}) {
  return (
    <section className={styles.summaryGrid} aria-label="Schema diff summary">
      <MetricTile
        label="Added"
        value={addedCount}
        sublabel="changes[].type === added"
        tone={addedCount > 0 ? 'success' : 'default'}
        isLoading={isLoading}
      />
      <MetricTile
        label="Removed"
        value={removedCount}
        sublabel="changes[].type === removed"
        tone={removedCount > 0 ? 'danger' : 'default'}
        isLoading={isLoading}
      />
      <MetricTile
        label="Type Changed"
        value={typeChangedCount}
        sublabel="changes[].type === type_changed"
        tone={typeChangedCount > 0 ? 'warning' : 'default'}
        isLoading={isLoading}
      />
      <MetricTile
        label="Unsupported Arrays"
        value={unsupportedArrayCount}
        sublabel="Inspection meta (outside changes[])"
        isLoading={isLoading}
      />
    </section>
  );
}
