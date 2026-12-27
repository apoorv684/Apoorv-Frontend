import { MetricTile } from '../../components/ui/index.js';
import styles from './ContractsPage.module.css';

/**
 * Summary monitoring counts computed directly from contractsService results.
 */
export function ContractOverviewStrip({ contracts = [], isLoading = false }) {
  const withReview = contracts.filter((c) => c.reviewCount > 0).length;
  const withSuppressed = contracts.filter((c) => c.suppressedCount > 0).length;
  const withArrays = contracts.filter((c) => c.hasUnsupportedArrays).length;

  return (
    <section className={styles.overviewStrip} aria-label="Contract monitoring summary">
      <MetricTile
        label="Total Contracts"
        value={contracts.length}
        sublabel="Mock monitored endpoints"
        isLoading={isLoading}
      />
      <MetricTile
        label="With Review Queue"
        value={withReview}
        sublabel="0.50 <= confidence < 0.85"
        tone={withReview > 0 ? 'warning' : 'default'}
        isLoading={isLoading}
      />
      <MetricTile
        label="With Suppressed"
        value={withSuppressed}
        sublabel="confidence < 0.50"
        isLoading={isLoading}
      />
      <MetricTile
        label="Unsupported Arrays"
        value={withArrays}
        sublabel="Flagged in inspection meta"
        isLoading={isLoading}
      />
    </section>
  );
}
