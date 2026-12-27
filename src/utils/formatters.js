/**
 * Formats a confidence score in [0, 1] as a fixed-precision decimal.
 * Defaults to 4 decimals to preserve engine precision (e.g. 0.9519).
 * @param {number | null | undefined} score
 * @param {number} [decimals=4]
 * @returns {string}
 */
export function formatConfidence(score, decimals = 4) {
  if (typeof score !== 'number' || Number.isNaN(score)) {
    return '—';
  }
  return Math.max(0, Math.min(1, score)).toFixed(decimals);
}

/**
 * Formats a ratio in [0, 1] as a percentage string.
 * @param {number | null | undefined} value
 * @param {number} [decimals=0]
 * @returns {string}
 */
export function formatPercent(value, decimals = 0) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return '—';
  }
  return `${(value * 100).toFixed(decimals)}%`;
}

/**
 * Formats latency in milliseconds.
 * @param {number | null | undefined} ms
 * @returns {string}
 */
export function formatLatency(ms) {
  if (typeof ms !== 'number' || Number.isNaN(ms)) {
    return '—';
  }
  if (ms < 1) {
    return `${ms.toFixed(2)} ms`;
  }
  if (ms < 1000) {
    return `${Math.round(ms)} ms`;
  }
  return `${(ms / 1000).toFixed(2)} s`;
}

/**
 * Formats a byte size into a compact human-readable unit.
 * @param {number | null | undefined} bytes
 * @returns {string}
 */
export function formatBytes(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes < 0) {
    return '—';
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Formats an ISO timestamp into a compact relative time string.
 * @param {string | number | Date} input
 * @param {number} [nowMs=Date.now()]
 * @returns {string}
 */
export function formatRelativeTime(input, nowMs = Date.now()) {
  const date = input instanceof Date ? input : new Date(input);
  const timestamp = date.getTime();
  if (Number.isNaN(timestamp)) {
    return '—';
  }

  const diffSeconds = Math.round((nowMs - timestamp) / 1000);
  const absSeconds = Math.abs(diffSeconds);

  if (absSeconds < 60) {
    return 'just now';
  }
  if (absSeconds < 3600) {
    const mins = Math.floor(absSeconds / 60);
    return diffSeconds >= 0 ? `${mins}m ago` : `in ${mins}m`;
  }
  if (absSeconds < 86400) {
    const hours = Math.floor(absSeconds / 3600);
    return diffSeconds >= 0 ? `${hours}h ago` : `in ${hours}h`;
  }
  const days = Math.floor(absSeconds / 86400);
  return diffSeconds >= 0 ? `${days}d ago` : `in ${days}d`;
}
