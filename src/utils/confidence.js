/**
 * Exact backend confidence threshold classification rules.
 *
 * Threshold statuses (computed from confidence score):
 * - auto:       score >= 0.85
 * - review:     score >= 0.50 and < 0.85
 * - suppressed: score < 0.50
 *
 * Human-review statuses (assigned by backend during human review,
 * NEVER computed by score threshold classification):
 * - approved
 * - rejected
 */

export const CONFIDENCE_THRESHOLDS = Object.freeze({
  AUTO_MIN: 0.85,
  REVIEW_MIN: 0.5,
});

export const CONFIDENCE_STATUS = Object.freeze({
  AUTO: 'auto',
  REVIEW: 'review',
  SUPPRESSED: 'suppressed',
});

export const REVIEW_DECISION_STATUS = Object.freeze({
  APPROVED: 'approved',
  REJECTED: 'rejected',
});

export const ALL_MAPPING_STATUSES = Object.freeze([
  CONFIDENCE_STATUS.AUTO,
  CONFIDENCE_STATUS.REVIEW,
  CONFIDENCE_STATUS.SUPPRESSED,
  REVIEW_DECISION_STATUS.APPROVED,
  REVIEW_DECISION_STATUS.REJECTED,
]);

export const CONFIDENCE_STATUS_META = Object.freeze({
  [CONFIDENCE_STATUS.AUTO]: Object.freeze({
    status: CONFIDENCE_STATUS.AUTO,
    label: 'auto',
    rangeLabel: '>= 0.85',
    description: 'Eligible for automatic mapping per backend rule',
    colorToken: 'var(--conf-auto)',
    textToken: 'var(--conf-auto-text)',
    bgToken: 'var(--conf-auto-bg)',
    borderToken: 'var(--conf-auto-border)',
  }),
  [CONFIDENCE_STATUS.REVIEW]: Object.freeze({
    status: CONFIDENCE_STATUS.REVIEW,
    label: 'review',
    rangeLabel: '0.50 – 0.8499',
    description: 'Held for human review (backend-dependent action)',
    colorToken: 'var(--conf-review)',
    textToken: 'var(--conf-review-text)',
    bgToken: 'var(--conf-review-bg)',
    borderToken: 'var(--conf-review-border)',
  }),
  [CONFIDENCE_STATUS.SUPPRESSED]: Object.freeze({
    status: CONFIDENCE_STATUS.SUPPRESSED,
    label: 'suppressed',
    rangeLabel: '< 0.50',
    description: 'Suppressed below confidence floor',
    colorToken: 'var(--conf-suppressed)',
    textToken: 'var(--conf-suppressed-text)',
    bgToken: 'var(--conf-suppressed-bg)',
    borderToken: 'var(--conf-suppressed-border)',
  }),
});

export const REVIEW_DECISION_META = Object.freeze({
  [REVIEW_DECISION_STATUS.APPROVED]: Object.freeze({
    status: REVIEW_DECISION_STATUS.APPROVED,
    label: 'approved',
    description: 'Approved during human review (backend-assigned)',
    colorToken: 'var(--status-info)',
    textToken: 'var(--status-info-text)',
    bgToken: 'var(--status-info-muted)',
    borderToken: 'var(--status-info-border)',
  }),
  [REVIEW_DECISION_STATUS.REJECTED]: Object.freeze({
    status: REVIEW_DECISION_STATUS.REJECTED,
    label: 'rejected',
    description: 'Rejected during human review (backend-assigned)',
    colorToken: 'var(--status-danger)',
    textToken: 'var(--status-danger-text)',
    bgToken: 'var(--status-danger-muted)',
    borderToken: 'var(--status-danger-border)',
  }),
});

/**
 * Classifies a numeric confidence score strictly into threshold statuses:
 * "auto" | "review" | "suppressed".
 * Does NOT return human-review statuses ("approved" | "rejected").
 *
 * @param {number} score
 * @returns {'auto' | 'review' | 'suppressed'}
 */
export function getConfidenceStatus(score) {
  if (typeof score !== 'number' || Number.isNaN(score)) {
    return CONFIDENCE_STATUS.SUPPRESSED;
  }
  if (score >= CONFIDENCE_THRESHOLDS.AUTO_MIN) {
    return CONFIDENCE_STATUS.AUTO;
  }
  if (score >= CONFIDENCE_THRESHOLDS.REVIEW_MIN) {
    return CONFIDENCE_STATUS.REVIEW;
  }
  return CONFIDENCE_STATUS.SUPPRESSED;
}

/**
 * Returns threshold display metadata for a numeric confidence score.
 * @param {number} score
 */
export function getConfidenceMeta(score) {
  return CONFIDENCE_STATUS_META[getConfidenceStatus(score)];
}

/**
 * Type guard for backend-assigned human-review statuses.
 * @param {string} status
 * @returns {boolean}
 */
export function isHumanReviewStatus(status) {
  return status === REVIEW_DECISION_STATUS.APPROVED || status === REVIEW_DECISION_STATUS.REJECTED;
}

/**
 * Type guard for threshold-derived confidence statuses.
 * @param {string} status
 * @returns {boolean}
 */
export function isThresholdStatus(status) {
  return (
    status === CONFIDENCE_STATUS.AUTO ||
    status === CONFIDENCE_STATUS.REVIEW ||
    status === CONFIDENCE_STATUS.SUPPRESSED
  );
}

/**
 * Looks up display metadata for any valid mapping status without conflating
 * threshold classification with human-review decisions.
 * @param {'auto' | 'review' | 'suppressed' | 'approved' | 'rejected'} status
 */
export function getMappingStatusDisplayMeta(status) {
  if (isHumanReviewStatus(status)) {
    return REVIEW_DECISION_META[status];
  }
  if (isThresholdStatus(status)) {
    return CONFIDENCE_STATUS_META[status];
  }
  return CONFIDENCE_STATUS_META[CONFIDENCE_STATUS.SUPPRESSED];
}
