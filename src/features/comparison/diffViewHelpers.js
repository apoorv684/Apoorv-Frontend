import { getJsonValueType } from '../../utils/jsonDiff.js';
import { SCHEMA_CHANGE_TYPE, joinFieldPath } from '../../utils/schemaChanges.js';

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Formats a primitive or empty-object leaf value for side-by-side display
 * without mutating the source payload.
 * @param {unknown} value
 * @returns {string}
 */
export function formatLeafPreview(value) {
  if (value === undefined) {
    return '—';
  }
  if (value === null) {
    return 'null';
  }
  if (typeof value === 'string') {
    return `"${value}"`;
  }
  if (Array.isArray(value)) {
    return `[Array(${value.length})]`;
  }
  if (isPlainObject(value)) {
    return '{}';
  }
  return String(value);
}

/**
 * Safely reads a nested value by dot-notation path without mutating `source`.
 * Returns `{ found: boolean, value: unknown }`.
 * @param {unknown} source
 * @param {string} dotPath
 * @returns {{ found: boolean, value: unknown }}
 */
export function getValueAtDotPath(source, dotPath) {
  if (!isPlainObject(source) || typeof dotPath !== 'string' || !dotPath.trim()) {
    return { found: false, value: undefined };
  }

  const segments = dotPath.split('.').filter(Boolean);
  let current = source;

  for (const segment of segments) {
    if (!isPlainObject(current) || !Object.prototype.hasOwnProperty.call(current, segment)) {
      return { found: false, value: undefined };
    }
    current = current[segment];
  }

  return { found: true, value: current };
}

/**
 * Builds aligned side-by-side dot-notation leaf rows from expected and received
 * JSON payloads. Never mutates `expected` or `received`.
 *
 * - Nested plain objects are traversed with dot notation.
 * - Arrays are marked `unsupported_array` (inspection metadata only).
 * - Core diff statuses match `added`, `removed`, `type_changed`, or `unchanged`.
 *
 * @param {Record<string, unknown>} expected
 * @param {Record<string, unknown>} received
 */
export function buildSideBySideDiffRows(expected, received) {
  const rows = [];

  function walk(left, right, prefix) {
    const leftKeys = isPlainObject(left) ? Object.keys(left) : [];
    const rightKeys = isPlainObject(right) ? Object.keys(right) : [];
    const allKeys = Array.from(new Set([...leftKeys, ...rightKeys])).sort((a, b) =>
      a.localeCompare(b),
    );

    for (const key of allKeys) {
      const path = joinFieldPath(prefix, key);
      const hasLeft = isPlainObject(left) && Object.prototype.hasOwnProperty.call(left, key);
      const hasRight = isPlainObject(right) && Object.prototype.hasOwnProperty.call(right, key);

      const leftVal = hasLeft ? left[key] : undefined;
      const rightVal = hasRight ? right[key] : undefined;
      const leftType = hasLeft ? getJsonValueType(leftVal) : null;
      const rightType = hasRight ? getJsonValueType(rightVal) : null;

      if (leftType === 'array' || rightType === 'array') {
        rows.push({
          path,
          status: 'unsupported_array',
          expectedType: leftType,
          receivedType: rightType,
          expectedValue: leftVal,
          receivedValue: rightVal,
        });
        continue;
      }

      if (!hasLeft && hasRight) {
        if (isPlainObject(rightVal) && Object.keys(rightVal).length > 0) {
          walk({}, rightVal, path);
        } else {
          rows.push({
            path,
            status: SCHEMA_CHANGE_TYPE.ADDED,
            expectedType: null,
            receivedType: rightType,
            expectedValue: undefined,
            receivedValue: rightVal,
          });
        }
        continue;
      }

      if (hasLeft && !hasRight) {
        if (isPlainObject(leftVal) && Object.keys(leftVal).length > 0) {
          walk(leftVal, {}, path);
        } else {
          rows.push({
            path,
            status: SCHEMA_CHANGE_TYPE.REMOVED,
            expectedType: leftType,
            receivedType: null,
            expectedValue: leftVal,
            receivedValue: undefined,
          });
        }
        continue;
      }

      if (isPlainObject(leftVal) && isPlainObject(rightVal)) {
        const leftEmpty = Object.keys(leftVal).length === 0;
        const rightEmpty = Object.keys(rightVal).length === 0;
        if (leftEmpty && rightEmpty) {
          rows.push({
            path,
            status: 'unchanged',
            expectedType: 'object',
            receivedType: 'object',
            expectedValue: leftVal,
            receivedValue: rightVal,
          });
        } else {
          walk(leftVal, rightVal, path);
        }
        continue;
      }

      const status =
        leftType !== rightType ? SCHEMA_CHANGE_TYPE.TYPE_CHANGED : 'unchanged';

      rows.push({
        path,
        status,
        expectedType: leftType,
        receivedType: rightType,
        expectedValue: leftVal,
        receivedValue: rightVal,
      });
    }
  }

  walk(expected, received, '');
  return rows;
}
