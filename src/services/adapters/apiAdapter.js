import { ApiNotConfiguredError } from '../errors.js';

/**
 * Future FastAPI integration adapter.
 *
 * IMPORTANT:
 * - No backend endpoint paths are invented here.
 * - Every method fails explicitly with ApiNotConfiguredError until the team's
 *   actual FastAPI routes and OpenAPI schema are connected.
 * - Never silently fall back to mock data from this adapter.
 */
function notConfigured(operation) {
  return Promise.reject(new ApiNotConfiguredError(operation));
}

export const apiAdapter = Object.freeze({
  mode: 'api',

  getLatestAnalysis() {
    // TODO: Wire via httpRequest(<actual FastAPI path>) and validate with assertContractOutput()
    return notConfigured('getLatestAnalysis');
  },

  getAnalysisById() {
    // TODO: Wire via httpRequest(<actual FastAPI path>) and validate with assertContractOutput()
    return notConfigured('getAnalysisById');
  },

  listContracts() {
    // TODO: Wire via httpRequest(<actual FastAPI path>)
    return notConfigured('listContracts');
  },

  listComparisons() {
    // TODO: Wire via httpRequest(<actual FastAPI path>)
    return notConfigured('listComparisons');
  },

  getComparisonById() {
    // TODO: Wire via httpRequest(<actual FastAPI path>)
    return notConfigured('getComparisonById');
  },

  listMappings() {
    // TODO: Wire via httpRequest(<actual FastAPI path>)
    return notConfigured('listMappings');
  },

  submitMappingReview() {
    // TODO: Wire human-review decision ("approved" | "rejected") to actual FastAPI endpoint
    return notConfigured('submitMappingReview');
  },

  listTransformations() {
    // TODO: Wire via httpRequest(<actual FastAPI path>)
    return notConfigured('listTransformations');
  },

  getAnalyticsSummary() {
    // TODO: Wire via httpRequest(<actual FastAPI path>)
    return notConfigured('getAnalyticsSummary');
  },
});
