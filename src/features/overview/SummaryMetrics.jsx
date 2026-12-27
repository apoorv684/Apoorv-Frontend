import { MetricTile, Skeleton } from '../../components/ui/index.js';
import { formatLatency } from '../../utils/formatters.js';
import styles from './OverviewPage.module.css';

/**
 * Primary KPI tiles and secondary breakdown strip derived strictly from
 * analyticsService and contractsService mock data.
 */
export function SummaryMetrics({ totals, contractCount, range = '7d', isLoading = false }) {
  const humanReviewed = (totals?.approvedByHuman ?? 0) + (totals?.rejectedByHuman ?? 0);

  return (
    <>
      <section className={styles.primaryGrid} aria-label="Overview summary KPIs">
        <MetricTile
          label="Monitored Contracts"
          value={contractCount ?? totals?.monitoredContracts ?? 0}
          sublabel="Via contractsService (mock)"
          isLoading={isLoading}
          to="/contracts"
        />
        <MetricTile
          label="Detected Changes"
          value={totals?.detectedChanges ?? 0}
          sublabel={`added / removed / type_changed · ${range}`}
          isLoading={isLoading}
          to="/contracts"
        />
        <MetricTile
          label="Auto Mapped"
          value={totals?.autoMapped ?? 0}
          sublabel="confidence >= 0.85"
          tone="success"
          isLoading={isLoading}
          to="/mappings"
        />
        <MetricTile
          label="Pending Review"
          value={totals?.pendingReview ?? 0}
          sublabel="0.50 <= confidence < 0.85"
          tone="warning"
          isLoading={isLoading}
          to="/mappings"
        />
      </section>

      <section className={styles.secondaryStrip} aria-label="Additional status counts">
        <div className={styles.stripItem}>
          <span className={styles.stripLabel}>Suppressed (&lt; 0.50)</span>
          {isLoading ? (
            <Skeleton width={24} height={14} />
          ) : (
            <span className={styles.stripValue}>{totals?.suppressed ?? 0}</span>
          )}
        </div>
        <div className={styles.stripItem}>
          <span className={styles.stripLabel} title="Approved / Rejected by human review">
            Human-Reviewed
          </span>
          {isLoading ? (
            <Skeleton width={42} height={14} />
          ) : (
            <span className={styles.stripValue}>
              {humanReviewed} ({totals?.approvedByHuman ?? 0} / {totals?.rejectedByHuman ?? 0})
            </span>
          )}
        </div>
        <div className={styles.stripItem}>
          <span className={styles.stripLabel}>Unsupported Arrays Flagged</span>
          {isLoading ? (
            <Skeleton width={24} height={14} />
          ) : (
            <span className={styles.stripValue}>{totals?.unsupportedArraysFlagged ?? 0}</span>
          )}
        </div>
        <div className={styles.stripItem}>
          <span className={styles.stripLabel}>Avg Overhead (mock)</span>
          {isLoading ? (
            <Skeleton width={44} height={14} />
          ) : (
            <span className={styles.stripValue}>{formatLatency(totals?.avgOverheadMs)}</span>
          )}
        </div>
      </section>
    </>
  );
}
