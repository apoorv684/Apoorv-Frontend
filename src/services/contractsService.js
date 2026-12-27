import { getDataAdapter } from './dataMode.js';

export const contractsService = Object.freeze({
  listContracts(options = {}) {
    return getDataAdapter(options.mode).listContracts(options);
  },
});
