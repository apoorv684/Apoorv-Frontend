/**
 * Schema change types and dot-notation path helpers.
 *
 * Supported structural changes: added, removed, type_changed.
 * JSON arrays are explicitly marked unsupported by the current engine.
 */

export const SCHEMA_CHANGE_TYPE = Object.freeze({
  ADDED: 'added',
  REMOVED: 'removed',
  TYPE_CHANGED: 'type_changed',
  UNSUPPORTED: 'unsupported',
});

export const SCHEMA_CHANGE_META = Object.freeze({
  [SCHEMA_CHANGE_TYPE.ADDED]: Object.freeze({
    type: SCHEMA_CHANGE_TYPE.ADDED,
    label: 'added',
    description: 'Field present in received payload only',
    colorToken: 'var(--change-added)',
    textToken: 'var(--change-added-text)',
    bgToken: 'var(--change-added-bg)',
    borderToken: 'var(--change-added-border)',
  }),
  [SCHEMA_CHANGE_TYPE.REMOVED]: Object.freeze({
    type: SCHEMA_CHANGE_TYPE.REMOVED,
    label: 'removed',
    description: 'Field missing from received payload',
    colorToken: 'var(--change-removed)',
    textToken: 'var(--change-removed-text)',
    bgToken: 'var(--change-removed-bg)',
    borderToken: 'var(--change-removed-border)',
  }),
  [SCHEMA_CHANGE_TYPE.TYPE_CHANGED]: Object.freeze({
    type: SCHEMA_CHANGE_TYPE.TYPE_CHANGED,
    label: 'type_changed',
    description: 'JSON value type differs between expected and received',
    colorToken: 'var(--change-type-changed)',
    textToken: 'var(--change-type-changed-text)',
    bgToken: 'var(--change-type-changed-bg)',
    borderToken: 'var(--change-type-changed-border)',
  }),
  [SCHEMA_CHANGE_TYPE.UNSUPPORTED]: Object.freeze({
    type: SCHEMA_CHANGE_TYPE.UNSUPPORTED,
    label: 'unsupported',
    description: 'JSON arrays are not supported by the current engine',
    colorToken: 'var(--change-unsupported)',
    textToken: 'var(--change-unsupported-text)',
    bgToken: 'var(--change-unsupported-bg)',
    borderToken: 'var(--change-unsupported-border)',
  }),
});

/**
 * Joins path segments using dot notation (e.g. "customer.address.postal_code").
 * @param {...string} segments
 * @returns {string}
 */
export function joinFieldPath(...segments) {
  return segments.filter(Boolean).join('.');
}

/**
 * Splits a dot-notation field path into its segments.
 * @param {string} path
 * @returns {string[]}
 */
export function splitFieldPath(path) {
  if (typeof path !== 'string' || !path.trim()) {
    return [];
  }
  return path.split('.').filter(Boolean);
}
