import { getDataAdapter } from './dataMode.js';

export const mappingsService = Object.freeze({
  listMappings(options = {}) {
    return getDataAdapter(options.mode).listMappings(options);
  },

  /**
   * Backend-dependent human-review action ("approved" | "rejected").
   * Throws BackendRequiredError in mock mode and ApiNotConfiguredError until
   * FastAPI review persistence is connected.
   */
  submitMappingReview(mappingId, decision, options = {}) {
    return getDataAdapter(options.mode).submitMappingReview(mappingId, decision, options);
  },
});
