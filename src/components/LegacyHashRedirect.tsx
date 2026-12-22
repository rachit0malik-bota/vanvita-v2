'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LEGACY_HASH_TO_PATH } from '../lib/routes';

/**
 * Old links used hash routing (`/#schedule`, `/#concierge`, `/#coaching`, ...).
 * Browsers never send the hash to the server, so we translate it here to the
 * new real URL. Only runs on "/" (where old links landed) and only when the
 * hash matches a known legacy route, so in-page anchors keep working.
 */
export function LegacyHashRedirect() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== '/') return;
    const hash = window.location.hash.replace(/^#\/?/, '').trim();
    if (!hash) return;
    const target = LEGACY_HASH_TO_PATH[hash];
    if (target && target !== '/') {
      router.replace(target);
    }
  }, [pathname, router]);

  return null;
}
