import { SCHEMA_CHANGE_TYPE, joinFieldPath } from './schemaChanges.js';

/**
 * Core agreed change types emitted inside changes[].
 * JSON arrays are NOT part of changes[] — they are returned separately
 * inside frontend inspection metadata (unsupportedArrays).
 */
export const CORE_CHANGE_TYPES = Object.freeze([
  SCHEMA_CHANGE_TYPE.ADDED,
  SCHEMA_CHANGE_TYPE.REMOVED,
  SCHEMA_CHANGE_TYPE.TYPE_CHANGED,
]);

/**
 * Returns the normalized JSON value type.
 * Arrays are reported as "array" so callers can track them separately
 * as unsupported frontend inspection metadata.
 * @param {unknown} value
 * @returns {'object' | 'array' | 'null' | 'string' | 'number' | 'boolean' | 'undefined'}
 */
export function getJsonValueType(value) {
  if (value === null) {
    return 'null';
  }
  if (Array.isArray(value)) {
    return 'array';
  }
  const type = typeof value;
  if (type === 'object') {
    return 'object';
  }
  if (type === 'string' || type === 'number' || type === 'boolean') {
    return type;
  }
  return 'undefined';
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Compares two JSON objects recursively using dot-notation field paths.
 *
 * Output separation:
 * - `changes`: strictly conforms to the agreed contract: `{ type, field }`
 *   where `type` is ONLY "added" | "removed" | "type_changed".
 * - `unsupportedArrays`: separate frontend inspection metadata listing any
 *   encountered JSON array paths (never injected into `changes`).
 * - `inspectionMeta`: separate frontend-only type/value details & counts.
 *
 * @param {Record<string, unknown>} expected
 * @param {Record<string, unknown>} received
 */
export function diffJsonObjects(expected, received) {
  const changes = [];
  const unsupportedArrays = [];
  const details = [];

  function walk(left, right, prefix) {
    const keys = new Set([
      ...(isPlainObject(left) ? Object.keys(left) : []),
      ...(isPlainObject(right) ? Object.keys(right) : []),
    ]);

    for (const key of keys) {
      const field = joinFieldPath(prefix, key);
      const hasLeft = isPlainObject(left) && Object.prototype.hasOwnProperty.call(left, key);
      const hasRight = isPlainObject(right) && Object.prototype.hasOwnProperty.call(right, key);

      const leftVal = hasLeft ? left[key] : undefined;
      const rightVal = hasRight ? right[key] : undefined;
      const leftType = hasLeft ? getJsonValueType(leftVal) : null;
      const rightType = hasRight ? getJsonValueType(rightVal) : null;

      if (leftType === 'array' || rightType === 'array') {
        unsupportedArrays.push({
          field,
          reason: 'arrays_unsupported',
          expectedType: leftType,
          receivedType: rightType,
        });
        continue;
      }

      if (!hasLeft && hasRight) {
        if (isPlainObject(rightVal) && Object.keys(rightVal).length > 0) {
          walk({}, rightVal, field);
        } else {
          changes.push({ type: SCHEMA_CHANGE_TYPE.ADDED, field });
          details.push({
            type: SCHEMA_CHANGE_TYPE.ADDED,
            field,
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
          walk(leftVal, {}, field);
        } else {
          changes.push({ type: SCHEMA_CHANGE_TYPE.REMOVED, field });
          details.push({
            type: SCHEMA_CHANGE_TYPE.REMOVED,
            field,
            expectedType: leftType,
            receivedType: null,
            expectedValue: leftVal,
            receivedValue: undefined,
          });
        }
        continue;
      }

      if (isPlainObject(leftVal) && isPlainObject(rightVal)) {
        walk(leftVal, rightVal, field);
        continue;
      }

      if (leftType !== rightType) {
        changes.push({ type: SCHEMA_CHANGE_TYPE.TYPE_CHANGED, field });
        details.push({
          type: SCHEMA_CHANGE_TYPE.TYPE_CHANGED,
          field,
          expectedType: leftType,
          receivedType: rightType,
          expectedValue: leftVal,
          receivedValue: rightVal,
        });
      }
    }
  }

  walk(expected, received, '');

  const counts = {
    added: 0,
    removed: 0,
    type_changed: 0,
    unsupportedArrays: unsupportedArrays.length,
  };

  for (const change of changes) {
    counts[change.type] += 1;
  }

  return {
    changes,
    unsupportedArrays,
    inspectionMeta: {
      details,
      counts,
    },
  };
}
