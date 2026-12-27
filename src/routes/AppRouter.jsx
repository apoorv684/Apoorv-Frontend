import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from '../components/layout/index.js';
import { RouteFallback } from '../features/shared/RouteFallback.jsx';

const OverviewPage = lazy(() =>
  import('../features/overview/OverviewPage.jsx').then((m) => ({ default: m.OverviewPage })),
);
const ContractsPage = lazy(() =>
  import('../features/contracts/ContractsPage.jsx').then((m) => ({ default: m.ContractsPage })),
);
const ComparisonsPage = lazy(() =>
  import('../features/comparison/ComparisonsPage.jsx').then((m) => ({
    default: m.ComparisonsPage,
  })),
);
const MappingsPage = lazy(() =>
  import('../features/mappings/MappingsPage.jsx').then((m) => ({ default: m.MappingsPage })),
);
const HistoryPage = lazy(() =>
  import('../features/history/HistoryPage.jsx').then((m) => ({ default: m.HistoryPage })),
);
const AnalyticsPage = lazy(() =>
  import('../features/analytics/AnalyticsPage.jsx').then((m) => ({ default: m.AnalyticsPage })),
);
const NotFoundPage = lazy(() =>
  import('../features/shared/NotFoundPage.jsx').then((m) => ({ default: m.NotFoundPage })),
);

function withSuspense(node) {
  return <Suspense fallback={<RouteFallback />}>{node}</Suspense>;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={withSuspense(<OverviewPage />)} />
          <Route path="/contracts" element={withSuspense(<ContractsPage />)} />
          <Route path="/comparisons" element={withSuspense(<ComparisonsPage />)} />
          <Route path="/mappings" element={withSuspense(<MappingsPage />)} />
          <Route path="/history" element={withSuspense(<HistoryPage />)} />
          <Route path="/analytics" element={withSuspense(<AnalyticsPage />)} />
          <Route path="*" element={withSuspense(<NotFoundPage />)} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
