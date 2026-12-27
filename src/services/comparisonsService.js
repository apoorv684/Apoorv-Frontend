import { getDataAdapter } from './dataMode.js';

export const comparisonsService = Object.freeze({
  listComparisons(options = {}) {
    return getDataAdapter(options.mode).listComparisons(options);
  },

  getComparisonById(comparisonId, options = {}) {
    return getDataAdapter(options.mode).getComparisonById(comparisonId, options);
  },
});
