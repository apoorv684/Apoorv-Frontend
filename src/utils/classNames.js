/**
 * Joins truthy class names into a single space-delimited string.
 * @param {...(string | false | null | undefined)} values
 * @returns {string}
 */
export function classNames(...values) {
  return values.filter(Boolean).join(' ');
}
