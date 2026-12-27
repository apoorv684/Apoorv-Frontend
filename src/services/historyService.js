import { getDataAdapter } from './dataMode.js';

export const historyService = Object.freeze({
  listTransformations(options = {}) {
    return getDataAdapter(options.mode).listTransformations(options);
  },
});
