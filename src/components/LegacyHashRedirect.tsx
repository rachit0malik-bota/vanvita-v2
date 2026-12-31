'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LEGACY_HASH_TO_PATH } from '../lib/routes';

/**
 * Old links used hash routing (`/#schedule`, `/#concierge`, `/#coaching`, ...).
 * Browsers never send the hash to the server, so we translate it here to the
 * new real URL. Only runs on "/" (where old links landed) and only when the
 * hash matches a known legacy route, so in-page anchors keep working.
 *
 * Also handles Supabase Auth callbacks that land on the root with a hash:
 *   #access_token=...&type=invite   → /portal/accept-invite
 *   #access_token=...&type=recovery → /portal/reset-password (hash-based)
 */
export function LegacyHashRedirect() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== '/') return;
    const rawHash = window.location.hash.replace(/^#/, '');
    if (!rawHash) return;

    // Detect Supabase Auth hash fragments:
    //   Success case: access_token=...&type=invite|recovery
    //   Error case:   error=access_denied&error_code=otp_expired&...
    // Both must be forwarded to /portal/accept-invite so the UI can render
    // the appropriate state (set-password form or error message).
    if (rawHash.includes('access_token=') || rawHash.includes('error=')) {
      const params = new URLSearchParams(rawHash);

      if (rawHash.includes('access_token=')) {
        const type = params.get('type');
        const accessToken = params.get('access_token');
        if (!accessToken) return;

        if (type === 'invite' || type === 'recovery') {
          window.location.href = `/portal/accept-invite#${rawHash}`;
          return;
        }
        return;
      }

      // Error hash — forward regardless of type so AcceptInviteForm can show it
      if (rawHash.includes('error=')) {
        window.location.href = `/portal/accept-invite#${rawHash}`;
        return;
      }
    }

    // Legacy hash navigation
    const hash = rawHash.replace(/^\//, '').trim();
    const target = LEGACY_HASH_TO_PATH[hash];
    if (target && target !== '/') {
      router.replace(target);
    }
  }, [pathname, router]);

  return null;
}
