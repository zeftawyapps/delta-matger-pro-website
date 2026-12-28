import { NextRequest, NextResponse } from 'next/server';
import { RESERVED_TENANT_ROUTES } from './utils/tenantRouting';

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/images') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) {
    return NextResponse.next();
  }

  const first = segments[0];
  const firstLower = first.toLowerCase();

  // Ignore static files with extensions
  if (first.includes('.')) {
    return NextResponse.next();
  }

  // Root-level multi-tenant route aliases (single org / default)
  if (firstLower === 'b2b-home' && segments.length === 1) {
    return NextResponse.rewrite(new URL(`/${search}`, request.url));
  }
  if (firstLower === 'all-products' && segments.length === 1) {
    return NextResponse.rewrite(new URL(`/store${search}`, request.url));
  }
  if (firstLower === 'products' && segments[1]) {
    const target = new URL(`/store${search}`, request.url);
    target.searchParams.set('category', segments[1]);
    return NextResponse.rewrite(target);
  }
  if (firstLower === 'product-details' && segments[1]) {
    return NextResponse.rewrite(new URL(`/store/${segments[1]}${search}`, request.url));
  }

  // Path-based multi-tenant routing: /:orgName/...
  if (segments.length >= 2 && !RESERVED_TENANT_ROUTES.has(firstLower)) {
    const sub = segments[1].toLowerCase();
    const rest = segments.slice(2);

    if (sub === 'b2b-home') {
      return NextResponse.rewrite(new URL(`/${search}`, request.url));
    }
    if (sub === 'all-products' || sub === 'store') {
      if (rest.length > 0) {
        return NextResponse.rewrite(new URL(`/store/${rest.join('/')}${search}`, request.url));
      }
      return NextResponse.rewrite(new URL(`/store${search}`, request.url));
    }
    if (sub === 'products') {
      const target = new URL(`/store${search}`, request.url);
      if (rest[0]) target.searchParams.set('category', rest[0]);
      return NextResponse.rewrite(target);
    }
    if (sub === 'product-details' && rest[0]) {
      return NextResponse.rewrite(new URL(`/store/${rest[0]}${search}`, request.url));
    }
    if (sub === 'blog') {
      const tail = rest.length > 0 ? `/${rest.join('/')}` : '';
      return NextResponse.rewrite(new URL(`/blog${tail}${search}`, request.url));
    }
    if (sub === 'cart') {
      return NextResponse.rewrite(new URL(`/cart${search}`, request.url));
    }
    if (sub === 'hybrid') {
      return NextResponse.rewrite(new URL(`/hybrid${search}`, request.url));
    }

    // Fallback for /:orgName/:slug static pages
    return NextResponse.rewrite(new URL(`/${segments.slice(1).join('/')}${search}`, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
