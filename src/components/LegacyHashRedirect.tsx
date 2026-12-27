'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LEGACY_HASH_TO_PATH } from '../lib/routes';

/**
 * Old links used hash routing (`/#schedule`, `/#concierge`, `/#coaching`, ...).
 * Browsers never send the hash to the server, so we translate it here to the
 * new real URL. Handles both initial landing and same-page hash changes on "/".
 */
export function LegacyHashRedirect() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== '/') return;
    const applyHashRedirect = () => {
      const hash = window.location.hash.replace(/^#\/?/, '').trim();
      if (!hash) return;
      const target = LEGACY_HASH_TO_PATH[hash];
      if (target && target !== '/') {
        router.replace(target);
      }
    };

    applyHashRedirect();
    window.addEventListener('hashchange', applyHashRedirect);
    return () => window.removeEventListener('hashchange', applyHashRedirect);
  }, [pathname, router]);

  return null;
}
