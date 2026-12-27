import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, EmptyState, Skeleton } from '../../components/ui/index.js';
import { getConfidenceStatus, isHumanReviewStatus } from '../../utils/confidence.js';
import styles from './AnalyticsPage.module.css';

function ReviewTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null;
  }
  const item = payload[0].payload;
  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipLabel}>{item.label}</div>
      <div className={styles.tooltipRow}>
        <span>{item.group}</span>
        <span className={styles.tooltipValue}>{item.count}</span>
      </div>
    </div>
  );
}

/**
 * Visualizes threshold classifications (auto / review / suppressed) alongside
 * backend-assigned human-review decisions (approved / rejected) as distinct
 * categories computed from loaded mappings.
 */
export function ReviewDistributionChart({ mappings = [], isLoading = false, error = null }) {
  const { chartData, counts } = useMemo(() => {
    const summary = {
      auto: 0,
      review: 0,
      suppressed: 0,
      approved: 0,
      rejected: 0,
    };

    for (const item of mappings) {
      const threshold = getConfidenceStatus(item.confidence);
      summary[threshold] += 1;
      if (isHumanReviewStatus(item.status)) {
        summary[item.status] += 1;
      }
    }

    const bars = [
      { key: 'auto', label: 'auto', group: 'Threshold (>= 0.85)', count: summary.auto, color: '#34a867' },
      { key: 'review', label: 'review', group: 'Threshold (0.50–0.84)', count: summary.review, color: '#d49b35' },
      { key: 'suppressed', label: 'suppressed', group: 'Threshold (< 0.50)', count: summary.suppressed, color: '#6b7280' },
      { key: 'approved', label: 'approved', group: 'Human Decision', count: summary.approved, color: '#5b9bf8' },
      { key: 'rejected', label: 'rejected', group: 'Human Decision', count: summary.rejected, color: '#d9534f' },
    ];

    return { chartData: bars, counts: summary };
  }, [mappings]);

  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeading}>
          <h2 className={styles.cardTitle}>Threshold vs. Review Distribution</h2>
          <span className={styles.cardSub}>
            Score-based threshold bands separated from human-review decisions
          </span>
        </div>
      </div>

      {isLoading ? (
        <Skeleton height={220} radius="md" />
      ) : error ? (
        <div className={styles.errorBanner} role="alert">
          <strong className="mono">{error.code ?? 'ERROR'}</strong>: {error.message}
        </div>
      ) : mappings.length === 0 ? (
        <EmptyState
          compact
          title="No mappings to summarize"
          description="Distribution renders from loaded mapping records."
        />
      ) : (
        <>
          <div className={styles.chartContainer}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                barSize={26}
              >
                <CartesianGrid stroke="#23262d" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#6b7280', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                  axisLine={{ stroke: '#23262d' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#6b7280', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ReviewTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }} />
                <Bar dataKey="count" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                  {chartData.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className={styles.legendRow}>
            <div className={styles.legendGroup}>
              <span>Thresholds:</span>
              <Badge variant="auto">auto: {counts.auto}</Badge>
              <Badge variant="review">review: {counts.review}</Badge>
              <Badge variant="suppressed">suppressed: {counts.suppressed}</Badge>
            </div>
            <div className={styles.legendGroup}>
              <span>Decisions:</span>
              <Badge variant="approved">approved: {counts.approved}</Badge>
              <Badge variant="rejected">rejected: {counts.rejected}</Badge>
            </div>
          </div>
        </>
      )}
    </article>
  );
}
