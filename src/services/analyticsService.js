import { getDataAdapter } from './dataMode.js';

export const analyticsService = Object.freeze({
  getAnalyticsSummary(options = {}) {
    return getDataAdapter(options.mode).getAnalyticsSummary(options);
  },
});
