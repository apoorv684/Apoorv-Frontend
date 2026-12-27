import { getDataAdapter } from './dataMode.js';

/**
 * Core engine output contract service.
 * Returns strictly { changes: [{ type, field }], mappings: [{ id, old, new, confidence, status }] }.
 */
export const engineService = Object.freeze({
  getLatestAnalysis(options = {}) {
    return getDataAdapter(options.mode).getLatestAnalysis(options);
  },

  getAnalysisById(analysisId, options = {}) {
    return getDataAdapter(options.mode).getAnalysisById(analysisId, options);
  },
});
