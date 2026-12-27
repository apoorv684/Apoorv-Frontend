import {
  BarChart3,
  FileCode2,
  GitCompareArrows,
  History,
  LayoutDashboard,
  Link2,
} from 'lucide-react';

/**
 * Single source of truth for sidebar navigation, breadcrumbs, and route metadata.
 */
export const NAV_ITEMS = Object.freeze([
  {
    id: 'overview',
    label: 'Overview',
    path: '/',
    end: true,
    icon: LayoutDashboard,
    breadcrumb: 'Overview',
    description: 'Contract drift snapshot, mapping status counts, and current data source status.',
  },
  {
    id: 'contracts',
    label: 'Contracts',
    path: '/contracts',
    icon: FileCode2,
    breadcrumb: 'Contracts',
    description: 'Monitored JSON REST API endpoints with schema version and drift summaries.',
  },
  {
    id: 'comparisons',
    label: 'Comparisons',
    path: '/comparisons',
    icon: GitCompareArrows,
    breadcrumb: 'Comparisons',
    description: 'Expected vs. received JSON payloads with separate unsupported-array metadata.',
  },
  {
    id: 'mappings',
    label: 'Field Mappings',
    path: '/mappings',
    icon: Link2,
    breadcrumb: 'Field Mappings',
    description: 'Old-to-new field mapping suggestions with exact confidence thresholds and review status.',
  },
  {
    id: 'history',
    label: 'History',
    path: '/history',
    icon: History,
    breadcrumb: 'History',
    description: 'Payload mutation history records loaded through the transformation service.',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    path: '/analytics',
    icon: BarChart3,
    breadcrumb: 'Analytics',
    description: 'Contract test run summaries and confidence distribution overview.',
  },
]);

/**
 * Resolves navigation metadata for a given pathname.
 * @param {string} pathname
 */
export function getNavItemByPath(pathname) {
  if (pathname === '/') {
    return NAV_ITEMS[0];
  }
  return (
    NAV_ITEMS.find((item) => item.path !== '/' && pathname.startsWith(item.path)) ?? null
  );
}
