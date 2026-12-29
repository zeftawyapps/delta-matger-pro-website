import clientConfig from '@/config/clientConfig.json';

export const RESERVED_TENANT_ROUTES = new Set([
  'store',
  'blog',
  'cart',
  'hybrid',
  'api',
  '_next',
  'images',
  'favicon.ico',
  'splash',
  'b2b-home',
  'all-products',
  'products',
  'product-details',
  'orders',
  'login',
  'category',
  'offers',
  'raffles',
  'loyalty-wallet',
  'feedback',
  'error',
  'policies',
  'about-us-privacy',
  'privacy',
  'privacy-policy',
  'return',
  'return-policy',
  'refund',
  'returns',
  'terms',
  'terms-and-conditions',
]);

export interface TenantResolution {
  orgName: string;
  isExplicitTenant: boolean;
}

/**
 * Extracts the active organization name from URL path (`/:orgName/...`) or `?org=`.
 * Falls back to `clientConfig.defaultOrgName` when no explicit tenant is present.
 */
export function extractOrgFromLocation(
  pathname?: string,
  search?: string
): TenantResolution {
  const defaultOrg = clientConfig.defaultOrgName || 'default';
  const allowMultiOrgUrl =
    (clientConfig as { allowMultiOrgUrl?: boolean }).allowMultiOrgUrl === true;

  // When single-org / custom DNS mode is active, ignore org overrides from URL
  if (!allowMultiOrgUrl) {
    return { orgName: defaultOrg, isExplicitTenant: false };
  }

  if (search) {
    try {
      const params = new URLSearchParams(search);
      const queryOrg = params.get('org')?.trim();
      if (queryOrg) {
        return { orgName: queryOrg, isExplicitTenant: true };
      }
    } catch (_) {}
  }

  if (pathname) {
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length >= 2) {
      const first = segments[0];
      const firstLower = first.toLowerCase();
      if (!RESERVED_TENANT_ROUTES.has(firstLower) && !first.includes('.')) {
        return { orgName: decodeURIComponent(first), isExplicitTenant: true };
      }
    }
  }

  return { orgName: defaultOrg, isExplicitTenant: false };
}

/**
 * Prefixes internal paths with `/:orgName` when in explicit multi-tenant path mode.
 */
export function buildTenantHref(
  path: string,
  orgName?: string | null,
  isExplicitTenant?: boolean
): string {
  if (!path) return '/';
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('//') ||
    path.startsWith('mailto:') ||
    path.startsWith('tel:') ||
    path.startsWith('#')
  ) {
    return path;
  }

  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (!isExplicitTenant || !orgName) {
    return normalized;
  }

  const segments = normalized.split('/').filter(Boolean);
  if (segments[0]?.toLowerCase() === orgName.toLowerCase()) {
    return normalized;
  }

  if (normalized === '/') {
    return `/${encodeURIComponent(orgName)}/b2b-home`;
  }

  return `/${encodeURIComponent(orgName)}${normalized}`;
}
