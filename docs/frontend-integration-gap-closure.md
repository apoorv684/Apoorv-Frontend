# Frontend Integration Gap Closure Plan (`Apoorv-Frontend`)

This document provides a backend-independent integration plan for connecting **Apoorv-Frontend** to Hardik's upcoming **FastAPI** backend without modifying existing UI components, service contracts, or mock datasets until the OpenAPI specification is available.

---

## 1. Confirmed Frontend Behavior vs. Confirmed Team Contract

### Confirmed Frontend Behavior (Implemented in Phases 1–6)
- **Mode switching (`src/config/env.js`, `src/services/dataMode.js`):**
  - `VITE_DATA_MODE="mock"` (default) routes all service calls to `mockAdapter`.
  - `VITE_DATA_MODE="api"` routes all service calls to `apiAdapter` with **no silent fallback** to mocks.
  - `VITE_API_BASE_URL` configures the FastAPI origin.
- **HTTP transport (`src/services/httpClient.js`):**
  - `httpRequest(path, { method, body, headers, token, signal, timeoutMs, operation })` handles timeouts (`10000ms`), `AbortController` cancellation, JSON/text parsing, optional `Authorization: Bearer <token>` header injection, and `HttpError` normalization (`parsedBody.detail` extracted when it is a non-empty string).
- **UI isolation:** Zero UI components import from `src/mocks/*`; all data flows through `src/services/*` and `useAsyncData`.
- **Backend-dependent actions:** `Approve`, `Reject`, and `Run Live Check` remain `disabled` until Hardik's FastAPI endpoints are bound.

### Confirmed Team Contract (Source of Truth)
- Core `analyze()` output shape:
  ```json
  {
    "changes": [
      { "type": "added", "field": "full_name" },
      { "type": "removed", "field": "name" },
      { "type": "type_changed", "field": "user.active" }
    ],
    "mappings": [
      { "id": 1, "old": "name", "new": "full_name", "confidence": 0.9519, "status": "auto" }
    ]
  }
  ```
- **Allowed `changes[].type`:** `"added"`, `"removed"`, `"type_changed"` only.
- **Nested fields:** Dot notation (e.g., `"billing.address.postal_code"`).
- **Arrays:** Out of scope / unsupported; never placed inside `changes[]` (tracked separately by frontend inspection metadata `unsupportedArrays`).
- **Confidence thresholds:** `>= 0.85` → `auto`; `>= 0.50` and `< 0.85` → `review`; `< 0.50` → not suggested by engine (`suppressed` in frontend classification).
- **Applied mappings:** Only `auto` and human-reviewed `approved` mappings are applied.
- **Authentication header:** `Authorization: Bearer <token>`.
- **Error format:** `{"detail": "message"}`.

---

## 2. Existing API Adapter Audit (`src/services/adapters/apiAdapter.js`)

| Service & Operation | Current Adapter Function | Expected Frontend Input | Expected Normalized Output | Backend Information Still Required (`TBD`) |
| --- | --- | --- | --- | --- |
| `engineService.getLatestAnalysis` | `getLatestAnalysis(options)` | `options` (`{ signal, token }`) | `{ changes: [{ type, field }], mappings: [{ id, old, new, confidence, status }] }` | Route, HTTP method, auth requirement, outer envelope structure (`TBD`) |
| `engineService.getAnalysisById` | `getAnalysisById(analysisId, options)` | `analysisId`, `options` | Strict `{ changes, mappings }` | Route & path param (`analysisId` vs `contractId`), HTTP method, auth (`TBD`) |
| `contractsService.listContracts` | `listContracts(options)` | `options` (optional filters) | `Array<{ id, analysisId, service, method, endpoint, schemaVersion, previousVersion, lastCheckedAt, changeCount, mappingCount, autoCount, reviewCount, suppressedCount, hasUnsupportedArrays }>` | Route, HTTP method, pagination/filter query params, exact field names (`TBD`) |
| `comparisonsService.listComparisons` | `listComparisons(options)` | `options` | `Array<{ id, contractId, analysisId, endpoint, method, capturedAt, expectedPayload, receivedPayload, unsupportedArrays }>` | Route, HTTP method, payload snapshot field names (`TBD`) |
| `comparisonsService.getComparisonById` | `getComparisonById(comparisonId, options)` | `comparisonId`, `options` | Single comparison object or `null` | Route, HTTP method, 404 vs `null` handling (`TBD`) |
| `mappingsService.listMappings` | `listMappings(options)` | `{ analysisId, ...options }` | `Array<{ id, old, new, confidence, status }>` | Route, query/path param, whether bulk listing across contracts is supported (`TBD`) |
| `mappingsService.submitMappingReview` | `submitMappingReview(mappingId, decision, options)` | `mappingId`, `"approved" \| "rejected"`, `options` | Updated mapping object or confirmation (`TBD`) | Route, HTTP method, request body schema, response schema, auth (`TBD`) |
| `historyService.listTransformations` | `listTransformations(options)` | `options` | `Array<{ id, contractId, endpoint, method, timestamp, mappingId, old, new, confidence, status, latencyMs, beforeSnippet, afterSnippet }>` | Route, HTTP method, pagination/filter query params, trace field names (`TBD`) |
| `analyticsService.getAnalyticsSummary` | `getAnalyticsSummary(options)` | `options` | `{ range, totals, confidenceBuckets, driftTrend, testRuns }` | Route, HTTP method, `range` param, or whether raw data is aggregated client-side (`TBD`) |

---

## 3. Authentication Integration Plan (`Authorization: Bearer <token>`)

`httpClient.js` already accepts an optional `token` string in `httpRequest(path, { token, ... })` and attaches `Authorization: Bearer <token>` without altering requests when `token` is absent.

### Planned Wiring (Deferred Until Auth Contract Exists)
1. Introduce an in-memory/session token provider or `authService` module (separate from UI components).
2. Update `apiAdapter.js` operations to pass `token: options.token ?? getAuthToken()` and `signal: options.signal` into `httpRequest()`.
3. Add `401 Unauthorized` handling (clear stale token and prompt re-authentication) in a central response interceptor or `useAsyncData` error boundary.
4. Wire login/registration UI only after Hardik confirms the auth contract.

### Information Needed From Hardik (`TBD`)
- Login route, HTTP method, request schema (e.g. JSON vs. OAuth2 form-encoded), and token response schema: `TBD`
- User registration route, HTTP method, request/response schema: `TBD`
- Token lifetime, refresh mechanism (if any), and `401` vs `403` error conventions: `TBD`
- Which endpoints are public vs. require `Authorization: Bearer <token>`: `TBD`

---

## 4. Response Normalization Plan (`src/services/adapters/apiAdapter.js`)

All response adaptation will happen **strictly inside `apiAdapter.js`** so UI components, hooks, and `contractValidator.js` remain unchanged:

1. **Snake-case to camelCase normalization:**
   - Any confirmed snake_case fields from FastAPI/SQLite (for example, `expected_payload`, `received_payload`, `latency_ms`, `executed_at`) will be mapped inside small pure normalizer functions in `apiAdapter.js` to the camelCase shapes already consumed by `ContractsPage`, `ComparisonsPage`, `HistoryPage`, and `AnalyticsPage`.
   - No unconfirmed field names are assumed here; exact mappings will be written from Hardik's OpenAPI schema.
2. **Response envelope unwrapping:**
   - If FastAPI wraps `{ changes, mappings }` inside a larger envelope (e.g., metadata + payload), `apiAdapter.js` will extract the `{ changes, mappings }` core object before passing it to `assertContractOutput()` (`src/services/contractValidator.js`) so strict contract validation stays intact without relaxing any rules.
3. **Error normalization:**
   - `httpClient.js` already extracts string `parsedBody.detail` into `HttpError.message` while preserving `status` and `body`.
   - If FastAPI validation errors (`422`) return `detail` as an array (standard Pydantic `[{ loc, msg, type }]`), a small enhancement in `extractHttpErrorMessage()` can format `detail[0].msg` if needed once confirmed.
4. **Strict contract validation:**
   - `assertContractOutput()` must continue to run on `getLatestAnalysis()` and `getAnalysisById()` in `apiAdapter.js`, ensuring `changes[]` only contains `{ type, field }` (`added`, `removed`, `type_changed`) and `mappings[]` only contains `{ id, old, new, confidence, status }`.

---

## 5. Missing Backend Operations (`TBD`)

| Capability | Frontend Requirement | Route | HTTP Method | Request Schema | Response Schema | Auth Required |
| --- | --- | --- | --- | --- | --- | --- |
| **User registration & login** | Obtain Bearer token & manage session | `TBD` | `TBD` | `TBD` | `TBD` | Public (`TBD`) |
| **API registration** | Register endpoint URL, method, and baseline expected JSON schema | `TBD` | `TBD` | `TBD` | `TBD` | `Bearer <token>` (`TBD`) |
| **Contract comparison / `analyze()`** | Compare expected vs. received payloads and return `{ changes, mappings }` | `TBD` | `TBD` | `TBD` | Confirmed `{ changes, mappings }` (outer envelope `TBD`) | `Bearer <token>` (`TBD`) |
| **Mapping approval / rejection** | Enable `Approve` / `Reject` buttons and persist human decision | `TBD` | `TBD` | `TBD` | `TBD` | `Bearer <token>` (`TBD`) |
| **Payload transformation** | Apply `auto` and `approved` mappings to incoming/outgoing payloads | `TBD` | `TBD` | `TBD` | `TBD` | `Bearer <token>` (`TBD`) |
| **Payload replay** | Re-run a stored or modified payload against a registered endpoint | `TBD` | `TBD` | `TBD` | `TBD` | `Bearer <token>` (`TBD`) |
| **Transformation history** | Fetch persisted mutation traces (`before`/`after` snippets, latency, status) | `TBD` | `TBD` | `TBD` | `TBD` | `Bearer <token>` (`TBD`) |
| **Analytics** | Fetch drift trends, confidence distributions, and test run summaries | `TBD` | `TBD` | `TBD` | `TBD` | `Bearer <token>` (`TBD`) |

---

## 6. Request Efficiency Review (N+1 Patterns)

### Current Frontend Pattern
- `OverviewPage.jsx`: Calls `contractsService.listContracts()`, then fans out `Promise.all(contracts.map(c => engineService.getAnalysisById(c.analysisId)))` to derive pending review mappings.
- `MappingsPage.jsx`: Calls `contractsService.listContracts()`, then fans out `Promise.all(contracts.map(c => mappingsService.listMappings({ analysisId: c.analysisId })))`.
- `AnalyticsPage.jsx`: Same per-contract `mappingsService.listMappings` fan-out to compute confidence & review distributions.

### Optional Backend-Driven Improvements (No UI Change Needed Now)
- **Optional bulk mappings endpoint (`TBD`):** If Hardik exposes a single `listMappings()` endpoint without requiring `analysisId` (returning all mappings across contracts), `MappingsPage` and `AnalyticsPage` can make **1** request instead of `1 + N`.
- **Optional pending-review / summary endpoint (`TBD`):** If `getAnalyticsSummary()` or a dedicated queue endpoint returns pending reviews directly, `OverviewPage` avoids `N` extra `getAnalysisById()` calls.
- Both remain **optional backend decisions**; the current `Promise.all` pattern works out-of-the-box for small contract counts.

---

## 7. Recommended Integration Sequence

1. **Receive FastAPI OpenAPI spec** (`/openapi.json`) from Hardik with confirmed routes, methods, schemas, and auth rules.
2. **Bind auth & token flow:** Add `authService` + minimal login/session state using confirmed auth routes and pass `token` into `httpRequest()`.
3. **Bind read operations in `apiAdapter.js`:** Wire `listContracts`, `getLatestAnalysis`, `getAnalysisById`, `listComparisons`, `listMappings`, `listTransformations`, and `getAnalyticsSummary` with snake_case/envelope normalizers and `assertContractOutput()`.
4. **Bind mutation & review operations:** Wire `submitMappingReview`, API registration, live check, and replay, then enable the `Approve`, `Reject`, and `Run Live Check` buttons.
5. **Test in `VITE_DATA_MODE=api`:** Verify loading, empty, `401`, `422 {"detail": "..."}`, and happy-path flows end-to-end against the live FastAPI + SQLite server.

---

## 8. Final Integration Testing Checklist (Apoorv + Hardik)

- [ ] **Environment switch:** Set `VITE_DATA_MODE=api` and `VITE_API_BASE_URL=<FastAPI URL>`; confirm `Mock Data` badge switches to `API Mode` and zero mock data is served.
- [ ] **Auth flow:** Sign in, confirm `Authorization: Bearer <token>` is sent on protected requests, and verify `401` responses surface FastAPI `detail` cleanly.
- [ ] **Core `analyze()` contract:** Confirm `changes[]` only contains `{ type, field }` (`added`, `removed`, `type_changed`), nested fields use dot notation, and `assertContractOutput()` passes.
- [ ] **Unsupported arrays:** Send a payload containing a JSON array; confirm it is **not** in `changes[]` and appears only in separate unsupported-array inspection UI.
- [ ] **Thresholds & review:** Confirm `>= 0.85` → `auto`, `0.50–0.8499` → `review`, `< 0.50` omitted/suppressed; test `Approve` and `Reject` persistence across page reloads.
- [ ] **Applied mappings:** Confirm only `auto` and `approved` mappings are applied during transformation/replay.
- [ ] **Error handling:** Trigger `404` and `422` (`{"detail": "..."}`) from FastAPI and confirm the exact `detail` message renders in UI error banners.
- [ ] **History & Analytics:** Verify transformation traces, `before`/`after` snippets, drift trends, and test runs load cleanly with loading/empty/error states.
