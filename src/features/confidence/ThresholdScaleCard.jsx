import { useMemo } from 'react';
import { Badge, Skeleton } from '../../components/ui/index.js';
import {
  CONFIDENCE_STATUS,
  CONFIDENCE_STATUS_META,
  getConfidenceStatus,
  isHumanReviewStatus,
} from '../../utils/confidence.js';
import styles from './Confidence.module.css';

/**
 * Visualizes the exact backend confidence threshold rules:
 * - suppressed: < 0.50
 * - review:     >= 0.50 and < 0.85
 * - auto:       >= 0.85
 *
 * Strictly separates threshold classification counts from backend-assigned
 * human-review decisions ("approved" / "rejected").
 */
export function ThresholdScaleCard({ mappings = [], isLoading = false }) {
  const counts = useMemo(() => {
    const summary = {
      auto: 0,
      review: 0,
      suppressed: 0,
      approved: 0,
      rejected: 0,
      unreviewed: 0,
    };

    for (const item of mappings) {
      const threshold = getConfidenceStatus(item.confidence);
      summary[threshold] += 1;

      if (isHumanReviewStatus(item.status)) {
        summary[item.status] += 1;
      } else {
        summary.unreviewed += 1;
      }
    }

    return summary;
  }, [mappings]);

  const rules = [
    {
      ...CONFIDENCE_STATUS_META[CONFIDENCE_STATUS.AUTO],
      count: counts.auto,
    },
    {
      ...CONFIDENCE_STATUS_META[CONFIDENCE_STATUS.REVIEW],
      count: counts.review,
    },
    {
      ...CONFIDENCE_STATUS_META[CONFIDENCE_STATUS.SUPPRESSED],
      count: counts.suppressed,
    },
  ];

  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.heading}>
          <h2 className={styles.title}>Engine Confidence Thresholds</h2>
          <span className={styles.subtitle}>
            Exact backend classification bands across {mappings.length} loaded mapping(s)
          </span>
        </div>
        <Badge variant="neutral">0.50 / 0.85 cutoffs</Badge>
      </div>

      <div className={styles.scaleBarWrap} aria-hidden="true">
        <div className={styles.scaleBar}>
          <div className={styles.bandSuppressed} />
          <div className={styles.bandReview} />
          <div className={styles.bandAuto} />
        </div>
        <div className={styles.scaleTicks}>
          <div className={styles.tickStart}>
            <span>0.00</span>
            <span>0.50</span>
          </div>
          <div className={styles.tickMid}>
            <span>0.85</span>
          </div>
          <div className={styles.tickEnd}>
            <span>1.00</span>
          </div>
        </div>
      </div>

      <div className={styles.ruleGrid}>
        {rules.map((rule) => (
          <div className={styles.ruleRow} key={rule.status}>
            <Badge variant={rule.status}>{rule.label}</Badge>
            <span className={styles.ruleRange}>{rule.rangeLabel}</span>
            {isLoading ? (
              <Skeleton width={24} height={14} />
            ) : (
              <span className={styles.ruleCount}>{rule.count}</span>
            )}
          </div>
        ))}
      </div>

      <div className={styles.decisionStrip}>
        <span className={styles.decisionLabel}>
          Human-review decisions (separate from threshold):
        </span>
        <div className={styles.decisionBadges}>
          <Badge variant="approved">approved: {counts.approved}</Badge>
          <Badge variant="rejected">rejected: {counts.rejected}</Badge>
          <Badge variant="neutral">unreviewed: {counts.unreviewed}</Badge>
        </div>
      </div>
    </article>
  );
}
