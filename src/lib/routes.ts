import type { PageRoute } from '../types/vanvita';

/** Canonical URL path for every top-level page. */
export const PAGE_PATHS: Record<PageRoute, string> = {
  home: '/',
  'online-wellness': '/online-wellness',
  herway: '/herway',
  experts: '/experts',
  schedule: '/schedule',
  business: '/business',
  blog: '/journal',
  about: '/about',
  concierge: '/book',
  admin: '/admin',
};

export function pagePath(page: PageRoute): string {
  return PAGE_PATHS[page] ?? '/';
}

export function journalPostPath(slug: string): string {
  return `/journal/${slug}`;
}

/**
 * Old hash-based URLs (`/#schedule`, `/#coaching`, ...) -> new path.
 * Hashes are never sent to the server, so this map is applied on the client
 * by <LegacyHashRedirect />.
 */
export const LEGACY_HASH_TO_PATH: Record<string, string> = {
  home: '/',
  'online-wellness': '/online-wellness',
  herway: '/herway',
  experts: '/experts',
  schedule: '/schedule',
  business: '/business',
  blog: '/journal',
  about: '/about',
  concierge: '/book',
  admin: '/admin',
  // older aliases
  coaching: '/experts',
  library: '/online-wellness',
  retreats: '/business',
  journal: '/journal',
  studio: '/admin',
};

/** Resolve the current pathname to a PageRoute (used for nav highlighting). */
export function pageFromPathname(pathname: string | null): PageRoute {
  const path = (pathname || '/').replace(/\/+$/, '') || '/';
  if (path === '/') return 'home';
  if (path === '/journal' || path.startsWith('/journal/')) return 'blog';
  const match = (Object.keys(PAGE_PATHS) as PageRoute[]).find(
    (key) => PAGE_PATHS[key] === path
  );
  return match ?? 'home';
}
