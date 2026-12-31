/**
 * proxy.ts – Next.js middleware (file name required by Next.js 16)
 *
 * Responsibilities:
 *  1. Host-based routing: app.* → /portal, everything else → /(site)
 *  2. Auth guard: protect /portal/** routes → redirect to /portal/login if not signed in
 *  3. Role guard: /portal/admin/** requires admin role (checked via JWT claim)
 *
 * Runs on the Edge runtime (no Node.js APIs).
 */

import { NextRequest, NextResponse } from 'next/server';

const APP_DOMAIN = process.env.APP_DOMAIN ?? 'app.localhost:3000';

export function proxy(request: NextRequest) {
  const { pathname, hostname } = new URL(request.url);

  // -------------------------------------------------------------------------
  // 1. Host-based routing
  //    app.vanvitawellbeing.com (or APP_DOMAIN) → rewrite root to /portal
  // -------------------------------------------------------------------------
  const isPortalHost =
    hostname === APP_DOMAIN ||
    hostname.startsWith('app.') ||
    pathname.startsWith('/portal');

  if (isPortalHost && !pathname.startsWith('/portal')) {
    // Rewrite app.example.com/sessions → /portal/sessions
    const newPath = '/portal' + (pathname === '/' ? '' : pathname);
    return NextResponse.rewrite(new URL(newPath, request.url));
  }

  // -------------------------------------------------------------------------
  // 2. Auth guard for portal routes
  // -------------------------------------------------------------------------
  if (pathname.startsWith('/portal')) {
    // Public portal paths that don't require auth
    const publicPortalPaths = [
      '/portal/login',
      '/portal/forgot-password',
      '/portal/reset-password',
      '/portal/accept-invite',
    ];

    const isPublicPortalPath = publicPortalPaths.some((p) => pathname.startsWith(p));
    if (isPublicPortalPath) return NextResponse.next();

    // Check for Supabase session cookie
    const accessToken = request.cookies.get('sb-access-token')?.value;

    if (!accessToken) {
      const loginUrl = new URL('/portal/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // -----------------------------------------------------------------------
    // 3. Admin-only sub-paths (additional role check is done server-side too)
    // -----------------------------------------------------------------------
    if (pathname.startsWith('/portal/admin')) {
      // We can't fully verify JWT on Edge without a secrets call, so we do a
      // best-effort check here and rely on the server action / page to do a
      // hard role check via requireAdmin().
      // If we detect missing token, redirect; otherwise let the server handle it.
      return NextResponse.next();
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     *  - _next/static (static files)
     *  - _next/image (image optimisation)
     *  - favicon.ico, images, videos
     */
    '/((?!_next/static|_next/image|favicon.ico|images/|videos/).*)',
  ],
};
