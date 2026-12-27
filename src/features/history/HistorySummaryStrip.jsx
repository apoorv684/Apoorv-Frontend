import { MetricTile } from '../../components/ui/index.js';
import { getConfidenceStatus, isHumanReviewStatus } from '../../utils/confidence.js';
import { formatLatency } from '../../utils/formatters.js';
import styles from './HistoryPage.module.css';

/**
 * Summary strip computed strictly from loaded historyService transformation records.
 */
export function HistorySummaryStrip({ traces = [], isLoading = false }) {
  const autoThresholdCount = traces.filter(
    (item) => getConfidenceStatus(item.confidence) === 'auto',
  ).length;
  const approvedCount = traces.filter(
    (item) => isHumanReviewStatus(item.status) && item.status === 'approved',
  ).length;
  const avgLatency =
    traces.length > 0
      ? traces.reduce((sum, item) => sum + (item.latencyMs ?? 0), 0) / traces.length
      : null;

  return (
    <section className={styles.summaryGrid} aria-label="Transformation history summary">
      <MetricTile
        label="Recorded Traces"
        value={traces.length}
        sublabel="Via historyService (mock)"
        isLoading={isLoading}
      />
      <MetricTile
        label="Auto Threshold"
        value={autoThresholdCount}
        sublabel="confidence >= 0.85"
        tone={autoThresholdCount > 0 ? 'success' : 'default'}
        isLoading={isLoading}
      />
      <MetricTile
        label="Human-Approved"
        value={approvedCount}
        sublabel="Backend-assigned decision"
        tone={approvedCount > 0 ? 'info' : 'default'}
        isLoading={isLoading}
      />
      <MetricTile
        label="Avg Mutation Latency"
        value={formatLatency(avgLatency)}
        sublabel="Mock trace timing"
        isLoading={isLoading}
      />
    </section>
  );
}
