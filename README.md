# Self-Healing API Contract & Payload Mutation Engine — Frontend

Developer-focused React + Vite frontend for monitoring JSON REST API schema drift, inspecting expected vs. received payload diffs, reviewing old-to-new field mapping suggestions with confidence thresholds, and analyzing payload transformation history.

> **Current Mode:** Runs against isolated mock datasets through the service layer (`VITE_DATA_MODE=mock`). FastAPI endpoint binding in `src/services/adapters/apiAdapter.js` is prepared and documented, awaiting the team's confirmed FastAPI OpenAPI specification.

---

## Team Ownership

| Area | Owner | Scope |
| --- | --- | --- |
| **React Frontend (`Apoorv-Frontend`)** | **Apoorv** | UI, routing, design system, service/adapter layer, contract validation, client-side diff inspection |
| **FastAPI Backend** | **Hardik** | FastAPI routes, OpenAPI spec, Bearer authentication, API registration, payload transformation & replay |
| **Core Engine & Database** | **Lakshya** | Core schema analysis engine (`analyze()`), SQLite persistence, output contract |

---

## Tech Stack

- **Framework:** React `^19.3.1` + Vite `^8.4.5` (JavaScript `.jsx`, ESM)
- **Routing:** `react-router-dom` `^7.18.8` (lazy-loaded routes via `React.lazy` + `Suspense`)
- **Styling:** CSS Modules + CSS Custom Properties (`src/styles/tokens.css`, charcoal dark theme)
- **Typography:** `@fontsource-variable/geist` & `@fontsource-variable/geist-mono`
- **Icons & Charts:** `lucide-react` `^1.96.0`, `recharts` `^3.11.3` (split into `vendor-recharts` chunk)
- **Linting:** `oxlint` `^1.98.0`

---

## Getting Started

### Prerequisites
- Node.js 18+ (tested on Node `v26.15.1`) and `npm`

### Install & Run
```bash
npm install
npm run dev
```

### Available Scripts
| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server with HMR |
| `npm run lint` | Run `oxlint` across all source files |
| `npm run build` | Build production bundle with route-level code splitting |
| `npm run preview` | Preview the production build locally |

---

## Environment Configuration

Configured in `src/config/env.js`:

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_DATA_MODE` | `"mock"` | `"mock"` uses `mockAdapter.js`; `"api"` uses `apiAdapter.js` (no silent fallback to mocks) |
| `VITE_API_BASE_URL` | `""` | Base URL for the FastAPI server when `VITE_DATA_MODE=api` (e.g. `http://127.0.0.1:8000`) |

---

## Architecture

### Data Flow
UI components never import from `src/mocks/*` directly and never call `fetch()` directly. All data flows through a strict layered architecture:

```text
  src/features/* (UI Views & Drawers)
         │
         ▼
  src/hooks/useAsyncData.js (loading / empty / error / AbortController)
         │
         ▼
  src/services/*.js (engineService, contractsService, comparisonsService,
         │           mappingsService, historyService, analyticsService)
         ▼
  src/services/dataMode.js (reads VITE_DATA_MODE)
         │
    ┌────┴───────────────────────────────────┐
    ▼                                        ▼
mockAdapter.js                         apiAdapter.js
(reads src/mocks/*,                    (uses httpClient.js,
 validates via contractValidator.js)    throws ApiNotConfiguredError until
                                        Hardik's FastAPI routes are bound)
                                             │
                                             ▼
                                       httpClient.js
                                       (Authorization: Bearer <token>,
                                        FastAPI {"detail": "..."} errors,
                                        AbortController timeout)
```

### Folder Structure
```text
Apoorv-Frontend/
├── docs/
│   ├── backend-integration-contract.md      # Core contract, auth, errors, & TBD endpoints
│   ├── frontend-integration-gap-closure.md  # Adapter audit, normalization & testing checklist
│   └── backend-developer-handoff.md         # Handoff guide for FastAPI integration
├── src/
│   ├── components/
│   │   ├── layout/     # AppShell, Sidebar, TopBar, PageHeader, DetailDrawer
│   │   └── ui/         # Badge, Button, CodeBlock, ConfidenceBar, DataTable,
│   │                   # EmptyState, MethodTag, MetricTile, SearchInput, Select,
│   │                   # Skeleton, StatusDot, Tabs
│   ├── config/         # env.js, navigation.js
│   ├── features/
│   │   ├── overview/   # SummaryMetrics, DriftTrendChart, PendingReviewsCard, RecentEventsTable
│   │   ├── contracts/  # ContractOverviewStrip, ContractFilters, ContractsTable, ContractDetailDrawer
│   │   ├── comparison/ # ComparisonToolbar, DiffSummaryStrip, PayloadDiffViewer,
│   │   │               # SchemaChangesTable, UnsupportedArraysPanel, diffViewHelpers
│   │   ├── confidence/ # ThresholdScaleCard, ConfidenceDistributionChart
│   │   ├── mappings/   # MappingFilters, MappingsTable, MappingConnector, MappingInspectorDrawer
│   │   ├── history/    # HistorySummaryStrip, HistoryFilters, TransformationTraceDrawer
│   │   ├── analytics/  # AnalyticsSummaryStrip, SchemaChangeBreakdownChart,
│   │   │               # ReviewDistributionChart, TestRunsTable, TestRunDetailDrawer
│   │   └── shared/     # RouteFallback, NotFoundPage
│   ├── hooks/          # useAsyncData, useKeyboardShortcut, useMediaQuery
│   ├── mocks/          # Isolated mock datasets (imported only by mockAdapter.js)
│   ├── routes/         # AppRouter.jsx (React.lazy + Suspense)
│   ├── services/       # Service facades, contractValidator, errors, httpClient, adapters/
│   ├── styles/         # tokens.css, global.css, utilities.css
│   └── utils/          # classNames, confidence, formatters, jsonDiff, schemaChanges
├── index.html
├── package.json
└── vite.config.js      # Rolldown manualChunks (vendor-react, vendor-recharts)
```

---

## Routes & Features

| Route | View | Key Capabilities |
| --- | --- | --- |
| `/` | **Overview** | KPI summary strip, Recharts `API Drift Trend`, `Pending Review Queue` (`0.50–0.8499`), sortable `Recent Events` table |
| `/contracts` | **Contracts** | Service/method/flag filters, sortable contracts table, tabbed `ContractDetailDrawer` (`Changes`, `Mappings`, `Raw Contract JSON`) |
| `/comparisons` | **Comparisons** | Snapshot selector, `Structured Diff` vs. `Raw JSON` (`CodeBlock` with copy), `Show unchanged` toggle, `SchemaChangesTable`, separate `UnsupportedArraysPanel` |
| `/mappings` | **Field Mappings** | Multi-endpoint aggregation, `?analysis=` query param, `ThresholdScaleCard`, `ConfidenceDistributionChart`, separated `Threshold` vs. `Decision` columns, `MappingInspectorDrawer` |
| `/history` | **History** | Trace summary strip, search/endpoint/status filters, `?trace=` query param, `TransformationTraceDrawer` with `beforeSnippet` / `afterSnippet` |
| `/analytics` | **Analytics** | Summary KPIs, `SchemaChangeBreakdownChart`, `ConfidenceDistributionChart`, `ReviewDistributionChart`, `TestRunsTable` + `TestRunDetailDrawer` |

---

## Core Engine Contract & Domain Rules

The frontend enforces the team's agreed core output contract in `src/services/contractValidator.js` and `src/utils/confidence.js`:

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

- **Allowed `changes[].type`:** `added`, `removed`, `type_changed` only.
- **Nested fields:** Represented using **dot notation** (e.g., `billing.address.postal_code`).
- **JSON arrays:** Out of scope / unsupported by the engine. Arrays are **never** emitted inside `changes[]` and are surfaced separately via `unsupportedArrays` inspection metadata.
- **Confidence thresholds (`getConfidenceStatus`):**
  - `>= 0.85` → `auto`
  - `>= 0.50` and `< 0.85` → `review`
  - `< 0.50` → `suppressed` (omitted by engine)
- **Human-review decisions:** `approved` and `rejected` are tracked strictly separately from score thresholds (`isHumanReviewStatus`). Only `auto` and `approved` mappings are applied during transformation. `Approve`, `Reject`, and `Run Live Check` controls remain `disabled` until FastAPI persistence is connected.

---

## Backend Integration Documentation

See `docs/` for full FastAPI integration specifications and handoff checklists:
- [docs/backend-integration-contract.md](docs/backend-integration-contract.md)
- [docs/frontend-integration-gap-closure.md](docs/frontend-integration-gap-closure.md)
- [docs/backend-developer-handoff.md](docs/backend-developer-handoff.md)
