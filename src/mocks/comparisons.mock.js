/**
 * Expected vs. received JSON payload comparison snapshots.
 *
 * NOTE: `unsupportedArrays` is strictly frontend inspection metadata and is
 * NEVER mixed into the core backend `changes[]` array.
 *
 * MOCK DATA ONLY — never import directly inside UI components.
 */

export const MOCK_COMPARISONS = Object.freeze([
  {
    id: 'cmp-user-v2',
    contractId: 'contract-users-get',
    analysisId: 'analysis-user-v2',
    endpoint: '/v1/users/{id}',
    method: 'GET',
    capturedAt: '2026-12-27T08:18:00.000Z',
    expectedPayload: {
      user_id: 'usr_10492',
      name: 'Riya Verma',
      email: 'riya@example.com',
      role: 'admin',
    },
    receivedPayload: {
      id: 'usr_10492',
      full_name: 'Riya Verma',
      email: 'riya@example.com',
      role: 'admin',
    },
    unsupportedArrays: [],
  },
  {
    id: 'cmp-checkout-nested',
    contractId: 'contract-checkout-post',
    analysisId: 'analysis-checkout-nested',
    endpoint: '/v1/checkout/session',
    method: 'POST',
    capturedAt: '2026-12-27T08:04:00.000Z',
    expectedPayload: {
      customer: {
        full_name: 'Arjun Nair',
        email: 'arjun@example.com',
      },
      billing: {
        address: {
          postal_code: '560001',
          country: 'IN',
        },
      },
      account: {
        is_verified: true,
      },
      legacy_ref: 'ref_881',
      line_items: [{ sku: 'SKU-100', qty: 1 }],
    },
    receivedPayload: {
      customer: {
        display_name: 'Arjun Nair',
        email: 'arjun@example.com',
      },
      billing: {
        address: {
          zip_code: '560001',
          country: 'IN',
        },
      },
      account: {
        is_verified: 'true',
      },
      metadata: {
        trace_tag: 'tr_902',
      },
      line_items: [{ sku: 'SKU-100', qty: 2 }],
    },
    unsupportedArrays: [
      {
        field: 'line_items',
        reason: 'arrays_unsupported',
      },
    ],
  },
  {
    id: 'cmp-invoice-reviewed',
    contractId: 'contract-invoices-get',
    analysisId: 'analysis-invoice-reviewed',
    endpoint: '/v1/invoices/{invoice_id}',
    method: 'GET',
    capturedAt: '2026-12-27T07:42:00.000Z',
    expectedPayload: {
      invoice: {
        amount: 4500,
        curr: 'USD',
        paid_at: '2026-12-27T06:00:00Z',
      },
    },
    receivedPayload: {
      invoice: {
        total_amount: 4500,
        currency_code: 'USD',
        paid_at: 1798351200,
      },
    },
    unsupportedArrays: [],
  },
]);
