import { ALL_MAPPING_STATUSES } from '../utils/confidence.js';
import { CORE_CHANGE_TYPES } from '../utils/jsonDiff.js';
import { ContractValidationError } from './errors.js';

const ALLOWED_CHANGE_TYPES = new Set(CORE_CHANGE_TYPES);
const ALLOWED_MAPPING_STATUSES = new Set(ALL_MAPPING_STATUSES);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Validates that a payload strictly conforms to the agreed core output contract:
 * {
 *   changes: [{ type: "added" | "removed" | "type_changed", field: string }],
 *   mappings: [{ id: number, old: string, new: string, confidence: number, status: string }]
 * }
 *
 * Strictly rejects extra keys inside `changes[]` items and rejects any
 * non-agreed `changes[].type` values (such as "unsupported").
 *
 * @param {unknown} payload
 * @returns {{ valid: boolean, issues: string[] }}
 */
export function validateContractOutput(payload) {
  const issues = [];

  if (!isPlainObject(payload)) {
    return { valid: false, issues: ['Payload must be a JSON object'] };
  }

  const topKeys = Object.keys(payload);
  for (const key of topKeys) {
    if (key !== 'changes' && key !== 'mappings') {
      issues.push(`Unexpected top-level key "${key}"`);
    }
  }

  if (!Array.isArray(payload.changes)) {
    issues.push('"changes" must be an array');
  } else {
    payload.changes.forEach((item, index) => {
      if (!isPlainObject(item)) {
        issues.push(`changes[${index}] must be an object`);
        return;
      }
      const keys = Object.keys(item);
      if (keys.length !== 2 || !keys.includes('type') || !keys.includes('field')) {
        issues.push(
          `changes[${index}] must contain only keys "type" and "field" (received: ${keys.join(', ')})`,
        );
      }
      if (!ALLOWED_CHANGE_TYPES.has(item.type)) {
        issues.push(
          `changes[${index}].type must be one of added, removed, type_changed (received: ${String(item.type)})`,
        );
      }
      if (typeof item.field !== 'string' || !item.field.trim()) {
        issues.push(`changes[${index}].field must be a non-empty string`);
      }
    });
  }

  if (!Array.isArray(payload.mappings)) {
    issues.push('"mappings" must be an array');
  } else {
    payload.mappings.forEach((item, index) => {
      if (!isPlainObject(item)) {
        issues.push(`mappings[${index}] must be an object`);
        return;
      }
      const requiredKeys = ['id', 'old', 'new', 'confidence', 'status'];
      const keys = Object.keys(item);
      if (keys.length !== requiredKeys.length || requiredKeys.some((k) => !keys.includes(k))) {
        issues.push(
          `mappings[${index}] must contain only keys ${requiredKeys.join(', ')} (received: ${keys.join(', ')})`,
        );
      }
      if (typeof item.id !== 'number' || !Number.isInteger(item.id)) {
        issues.push(`mappings[${index}].id must be an integer`);
      }
      if (typeof item.old !== 'string' || !item.old.trim()) {
        issues.push(`mappings[${index}].old must be a non-empty string`);
      }
      if (typeof item.new !== 'string' || !item.new.trim()) {
        issues.push(`mappings[${index}].new must be a non-empty string`);
      }
      if (
        typeof item.confidence !== 'number' ||
        Number.isNaN(item.confidence) ||
        item.confidence < 0 ||
        item.confidence > 1
      ) {
        issues.push(`mappings[${index}].confidence must be a number between 0 and 1`);
      }
      if (!ALLOWED_MAPPING_STATUSES.has(item.status)) {
        issues.push(`mappings[${index}].status is invalid (received: ${String(item.status)})`);
      }
    });
  }

  return { valid: issues.length === 0, issues };
}

/**
 * Asserts contract validity and returns the validated payload.
 * Throws ContractValidationError on any mismatch.
 *
 * @template T
 * @param {T} payload
 * @returns {T}
 */
export function assertContractOutput(payload) {
  const result = validateContractOutput(payload);
  if (!result.valid) {
    throw new ContractValidationError(result.issues, payload);
  }
  return payload;
}
