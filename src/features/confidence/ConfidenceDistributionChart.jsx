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
import { EmptyState, Skeleton } from '../../components/ui/index.js';
import { getConfidenceStatus } from '../../utils/confidence.js';
import styles from './Confidence.module.css';

const BUCKET_DEFS = [
  { id: 'suppressed', label: '< 0.50', status: 'suppressed', color: '#6b7280' },
  { id: 'review_low', label: '0.50–0.69', status: 'review', color: '#d49b35' },
  { id: 'review_high', label: '0.70–0.84', status: 'review', color: '#d49b35' },
  { id: 'auto_std', label: '0.85–0.92', status: 'auto', color: '#34a867' },
  { id: 'auto_high', label: '0.93–1.00', status: 'auto', color: '#34a867' },
];

function DistributionTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null;
  }
  const bucket = payload[0].payload;
  return (
    <div className={styles.tooltip}>
      <span className={styles.tooltipTitle}>{bucket.label}</span>
      <span className={styles.tooltipMeta}>
        threshold: {bucket.status} · count: {bucket.count}
      </span>
    </div>
  );
}

/**
 * Histogram of actual loaded mapping confidence scores bucketed strictly by
 * engine threshold ranges. Never fabricates scores.
 */
export function ConfidenceDistributionChart({ mappings = [], isLoading = false }) {
  const chartData = useMemo(() => {
    const counts = {
      suppressed: 0,
      review_low: 0,
      review_high: 0,
      auto_std: 0,
      auto_high: 0,
    };

    for (const item of mappings) {
      const score = item.confidence;
      const status = getConfidenceStatus(score);
      if (status === 'suppressed') {
        counts.suppressed += 1;
      } else if (status === 'review') {
        if (score < 0.7) {
          counts.review_low += 1;
        } else {
          counts.review_high += 1;
        }
      } else if (score < 0.93) {
        counts.auto_std += 1;
      } else {
        counts.auto_high += 1;
      }
    }

    return BUCKET_DEFS.map((def) => ({
      ...def,
      count: counts[def.id],
    }));
  }, [mappings]);

  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.heading}>
          <h2 className={styles.title}>Confidence Score Distribution</h2>
          <span className={styles.subtitle}>
            Computed directly from loaded mapping confidence values
          </span>
        </div>
      </div>

      {isLoading ? (
        <Skeleton height={204} radius="md" />
      ) : mappings.length === 0 ? (
        <EmptyState
          compact
          title="No mappings to chart"
          description="Confidence distribution renders from loaded mapping records."
        />
      ) : (
        <div className={styles.chartContainer}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
              barSize={28}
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
              <Tooltip
                content={<DistributionTooltip />}
                cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }}
              />
              <Bar dataKey="count" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                {chartData.map((entry) => (
                  <Cell key={entry.id} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </article>
  );
}
