'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  getApiPendingCount,
  installApiActivityTracker,
  subscribeApiActivity,
} from '../lib/apiActivity';

if (typeof window !== 'undefined') {
  installApiActivityTracker();
}

function getServerPendingCount() {
  return 0;
}

const HIDE_DELAY_MS = 180;

export function GlobalApiLoader() {
  const pendingCount = useSyncExternalStore(
    subscribeApiActivity,
    getApiPendingCount,
    getServerPendingCount,
  );
  const busy = pendingCount > 0;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    installApiActivityTracker();
  }, []);

  useEffect(() => {
    if (busy) {
      setVisible(true);
      return;
    }

    const timeoutId = window.setTimeout(() => setVisible(false), HIDE_DELAY_MS);
    return () => window.clearTimeout(timeoutId);
  }, [busy]);

  useEffect(() => {
    if (!visible) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.setAttribute('aria-busy', 'true');

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.removeAttribute('aria-busy');
    };
  }, [visible]);

  return (
    <div
      className={`global-api-loader${visible ? ' is-visible' : ''}`}
      role="alertdialog"
      aria-modal={visible}
      aria-live="assertive"
      aria-label="Loading"
      aria-hidden={!visible}
    >
      <img
        src="/images/vanvita-loader.png"
        alt=""
        width={44}
        height={44}
        className="global-api-loader__mark"
      />
    </div>
  );
}
