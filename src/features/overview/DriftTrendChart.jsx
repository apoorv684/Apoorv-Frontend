import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { EmptyState, Skeleton } from '../../components/ui/index.js';
import { classNames } from '../../utils/classNames.js';
import styles from './OverviewPage.module.css';

const SERIES_CONFIG = [
  { key: 'added', label: 'added', color: '#34a867' },
  { key: 'removed', label: 'removed', color: '#d9534f' },
  { key: 'type_changed', label: 'type_changed', color: '#d49b35' },
];

function DriftTooltip({ active, payload, label }) {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipLabel}>{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className={styles.tooltipRow}>
          <span className={styles.tooltipName}>
            <span
              className={styles.seriesSwatch}
              style={{ backgroundColor: entry.color }}
              aria-hidden="true"
            />
            <span>{entry.dataKey}</span>
          </span>
          <span className={styles.tooltipValue}>{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * Stacked bar chart visualizing API schema drift counts from analyticsService.
 * Strictly renders agreed core change types: added, removed, type_changed.
 */
export function DriftTrendChart({ data = [], range = '7d', isLoading = false, error = null }) {
  const [visibleSeries, setVisibleSeries] = useState({
    added: true,
    removed: true,
    type_changed: true,
  });

  function toggleSeries(key) {
    setVisibleSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.added && !next.removed && !next.type_changed) {
        return prev;
      }
      return next;
    });
  }

  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeading}>
          <h2 className={styles.cardTitle}>API Drift Trend</h2>
          <span className={styles.cardSub}>
            Mock schema change counts over last {range} · excludes unsupported arrays
          </span>
        </div>

        <div className={styles.seriesToggles} role="group" aria-label="Toggle change series">
          {SERIES_CONFIG.map((series) => {
            const active = visibleSeries[series.key];
            return (
              <button
                key={series.key}
                type="button"
                aria-pressed={active}
                onClick={() => toggleSeries(series.key)}
                className={classNames(styles.seriesBtn, !active && styles.seriesBtnInactive)}
              >
                <span
                  className={styles.seriesSwatch}
                  style={{ backgroundColor: series.color }}
                  aria-hidden="true"
                />
                <span>{series.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <Skeleton height={240} radius="md" />
      ) : error ? (
        <div className={styles.errorBanner} role="alert">
          <span>
            <strong className="mono">{error.code ?? 'ERROR'}</strong>: {error.message}
          </span>
        </div>
      ) : data.length === 0 ? (
        <EmptyState
          compact
          title="No drift data available"
          description="No schema drift records returned for this range."
        />
      ) : (
        <div className={styles.chartContainer}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }} barSize={24}>
              <CartesianGrid stroke="#23262d" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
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
              <Tooltip content={<DriftTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }} />
              {visibleSeries.added && (
                <Bar dataKey="added" stackId="drift" fill="#34a867" isAnimationActive={false} />
              )}
              {visibleSeries.removed && (
                <Bar dataKey="removed" stackId="drift" fill="#d9534f" isAnimationActive={false} />
              )}
              {visibleSeries.type_changed && (
                <Bar
                  dataKey="type_changed"
                  stackId="drift"
                  fill="#d49b35"
                  radius={[3, 3, 0, 0]}
                  isAnimationActive={false}
                />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </article>
  );
}
