import { MetricTile, Skeleton } from '../../components/ui/index.js';
import { formatLatency } from '../../utils/formatters.js';
import styles from './AnalyticsPage.module.css';

/**
 * Primary analytics KPIs and secondary breakdown strip derived strictly from
 * analyticsService and contractsService.
 */
export function AnalyticsSummaryStrip({ totals, contractCount, range = '7d', isLoading = false }) {
  return (
    <>
      <section className={styles.primaryGrid} aria-label="Analytics summary KPIs">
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
          label="Avg Overhead"
          value={formatLatency(totals?.avgOverheadMs)}
          sublabel="Mock mutation overhead"
          isLoading={isLoading}
        />
      </section>

      <section className={styles.secondaryStrip} aria-label="Analytics status breakdown">
        <div className={styles.stripItem}>
          <span className={styles.stripLabel}>Pending Review</span>
          {isLoading ? (
            <Skeleton width={24} height={14} />
          ) : (
            <span className={styles.stripValue}>{totals?.pendingReview ?? 0}</span>
          )}
        </div>
        <div className={styles.stripItem}>
          <span className={styles.stripLabel}>Suppressed (&lt; 0.50)</span>
          {isLoading ? (
            <Skeleton width={24} height={14} />
          ) : (
            <span className={styles.stripValue}>{totals?.suppressed ?? 0}</span>
          )}
        </div>
        <div className={styles.stripItem}>
          <span className={styles.stripLabel}>Human-Reviewed</span>
          {isLoading ? (
            <Skeleton width={42} height={14} />
          ) : (
            <span className={styles.stripValue}>
              {totals?.approvedByHuman ?? 0} approved / {totals?.rejectedByHuman ?? 0} rejected
            </span>
          )}
        </div>
        <div className={styles.stripItem}>
          <span className={styles.stripLabel}>Unsupported Arrays</span>
          {isLoading ? (
            <Skeleton width={24} height={14} />
          ) : (
            <span className={styles.stripValue}>{totals?.unsupportedArraysFlagged ?? 0}</span>
          )}
        </div>
      </section>
    </>
  );
}
