/**
 * Frontend preview metadata for monitored JSON REST API contracts.
 * Separate from the core { changes, mappings } backend output contract.
 *
 * MOCK DATA ONLY — never import directly inside UI components.
 */

export const MOCK_CONTRACTS = Object.freeze([
  {
    id: 'contract-users-get',
    analysisId: 'analysis-user-v2',
    service: 'users-service',
    method: 'GET',
    endpoint: '/v1/users/{id}',
    schemaVersion: 'v2.1',
    previousVersion: 'v2.0',
    lastCheckedAt: '2026-12-27T08:18:00.000Z',
    changeCount: 4,
    mappingCount: 2,
    autoCount: 2,
    reviewCount: 0,
    suppressedCount: 0,
    hasUnsupportedArrays: false,
  },
  {
    id: 'contract-checkout-post',
    analysisId: 'analysis-checkout-nested',
    service: 'checkout-service',
    method: 'POST',
    endpoint: '/v1/checkout/session',
    schemaVersion: 'v3.0',
    previousVersion: 'v2.4',
    lastCheckedAt: '2026-12-27T08:04:00.000Z',
    changeCount: 7,
    mappingCount: 3,
    autoCount: 1,
    reviewCount: 1,
    suppressedCount: 1,
    hasUnsupportedArrays: true,
  },
  {
    id: 'contract-invoices-get',
    analysisId: 'analysis-invoice-reviewed',
    service: 'billing-service',
    method: 'GET',
    endpoint: '/v1/invoices/{invoice_id}',
    schemaVersion: 'v1.8',
    previousVersion: 'v1.7',
    lastCheckedAt: '2026-12-27T07:42:00.000Z',
    changeCount: 5,
    mappingCount: 3,
    autoCount: 1,
    reviewCount: 0,
    suppressedCount: 0,
    hasUnsupportedArrays: false,
  },
]);
