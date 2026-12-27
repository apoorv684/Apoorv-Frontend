import { classNames } from '../../utils/classNames.js';
import { getConfidenceStatus, isHumanReviewStatus } from '../../utils/confidence.js';
import { formatConfidence } from '../../utils/formatters.js';
import { Badge } from './Badge.jsx';
import styles from './ConfidenceBar.module.css';

const FILL_CLASS = {
  auto: styles.fillAuto,
  review: styles.fillReview,
  suppressed: styles.fillSuppressed,
};

/**
 * Displays a numeric confidence score with a restrained horizontal meter.
 *
 * Strictly computes the bar color and threshold label via getConfidenceStatus():
 * - auto >= 0.85
 * - review >= 0.50 and < 0.85
 * - suppressed < 0.50
 *
 * Optional `decisionStatus` ("approved" | "rejected") renders separately as a
 * backend-assigned human-review badge without altering threshold classification.
 */
export function ConfidenceBar({
  score,
  showThresholdLabel = false,
  decisionStatus,
  decimals = 4,
  className,
}) {
  const clamped = typeof score === 'number' && !Number.isNaN(score) ? Math.max(0, Math.min(1, score)) : 0;
  const thresholdStatus = getConfidenceStatus(score);
  const percent = `${(clamped * 100).toFixed(1)}%`;

  return (
    <div className={classNames(styles.wrapper, className)}>
      <div
        className={styles.track}
        role="meter"
        aria-label="Mapping confidence score"
        aria-valuemin={0}
        aria-valuemax={1}
        aria-valuenow={Number(clamped.toFixed(4))}
      >
        <div
          className={classNames(styles.fill, FILL_CLASS[thresholdStatus])}
          style={{ width: percent }}
        />
      </div>
      <span className={styles.value}>{formatConfidence(score, decimals)}</span>
      {showThresholdLabel && <Badge variant={thresholdStatus}>{thresholdStatus}</Badge>}
      {decisionStatus && isHumanReviewStatus(decisionStatus) && (
        <Badge
          variant={decisionStatus}
          title="Backend-assigned human-review status"
        >
          {decisionStatus}
        </Badge>
      )}
    </div>
  );
}
