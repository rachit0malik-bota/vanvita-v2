type Listener = () => void;

let pendingCount = 0;
let navigationPending = 0;
let lastUrl = '';
const listeners = new Set<Listener>();
let patched = false;
let navigationTimeoutId: number | null = null;
let notifyScheduled = false;

function flushNotify() {
  notifyScheduled = false;
  for (const listener of listeners) listener();
}

function notify() {
  // Next.js updates history from useInsertionEffect. useSyncExternalStore
  // listeners must not run in that phase, or React throws.
  if (notifyScheduled) return;
  notifyScheduled = true;
  queueMicrotask(flushNotify);
}

function currentUrl() {
  return `${window.location.pathname}${window.location.search}`;
}

export function getApiPendingCount() {
  return pendingCount + navigationPending;
}

export function subscribeApiActivity(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function requestUrl(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

function getRequestHeaders(input: RequestInfo | URL, init?: RequestInit) {
  const headers = new Headers(init?.headers);
  if (typeof Request !== 'undefined' && input instanceof Request) {
    input.headers.forEach((value, key) => {
      if (!headers.has(key)) headers.set(key, value);
    });
  }
  return headers;
}

function isPrefetchOrHmr(headers: Headers) {
  return (
    headers.get('next-router-prefetch') === '1' ||
    headers.get('next-router-segment-prefetch') === '1' ||
    headers.get('next-hmr-refresh') === '1' ||
    headers.get('purpose') === 'prefetch'
  );
}

function parseSameOriginUrl(input: RequestInfo | URL) {
  try {
    const url = new URL(requestUrl(input), window.location.origin);
    if (url.origin !== window.location.origin) return null;
    return url;
  } catch {
    return null;
  }
}

function isTrackedApiRequest(input: RequestInfo | URL) {
  const url = parseSameOriginUrl(input);
  return Boolean(url?.pathname.startsWith('/api/'));
}

function isTrackedNavigationRequest(input: RequestInfo | URL, init?: RequestInit) {
  const url = parseSameOriginUrl(input);
  if (!url) return false;
  if (url.pathname.startsWith('/_next/')) return false;
  if (url.pathname.startsWith('/api/')) return false;

  const headers = getRequestHeaders(input, init);
  if (isPrefetchOrHmr(headers)) return false;

  return headers.get('rsc') === '1' || url.searchParams.has('_rsc');
}

function clearNavigationTimeout() {
  if (navigationTimeoutId !== null) {
    window.clearTimeout(navigationTimeoutId);
    navigationTimeoutId = null;
  }
}

function finishNavigationIfUrlChanged() {
  const nextUrl = currentUrl();
  if (nextUrl === lastUrl) return;
  lastUrl = nextUrl;
  if (navigationPending === 0) return;
  navigationPending = 0;
  clearNavigationTimeout();
  notify();
}

function startNavigation() {
  navigationPending = 1;
  notify();
  clearNavigationTimeout();
  navigationTimeoutId = window.setTimeout(() => {
    navigationPending = 0;
    navigationTimeoutId = null;
    notify();
  }, 8000);
}

function shouldTrackAnchorNavigation(anchor: HTMLAnchorElement, event: MouseEvent) {
  if (event.defaultPrevented) return false;
  if (event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (anchor.target && anchor.target !== '_self') return false;
  if (anchor.hasAttribute('download')) return false;

  const href = anchor.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
    return false;
  }

  try {
    const url = new URL(anchor.href, window.location.origin);
    if (url.origin !== window.location.origin) return false;
    return `${url.pathname}${url.search}` !== currentUrl();
  } catch {
    return false;
  }
}

function installNavigationListeners() {
  lastUrl = currentUrl();

  document.addEventListener(
    'click',
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href]');
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (!shouldTrackAnchorNavigation(anchor, event)) return;
      startNavigation();
    },
    true,
  );

  const wrapHistoryMethod = (method: 'pushState' | 'replaceState') => {
    const original = history[method].bind(history);
    history[method] = ((...args: Parameters<History['pushState']>) => {
      const result = original(...args);
      finishNavigationIfUrlChanged();
      return result;
    }) as History['pushState'];
  };

  wrapHistoryMethod('pushState');
  wrapHistoryMethod('replaceState');
  window.addEventListener('popstate', finishNavigationIfUrlChanged);
}

export function installApiActivityTracker() {
  if (patched || typeof window === 'undefined') return;
  patched = true;

  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const track = isTrackedApiRequest(input) || isTrackedNavigationRequest(input, init);
    if (track) {
      pendingCount += 1;
      notify();
    }

    try {
      return await originalFetch(input, init);
    } finally {
      if (track) {
        pendingCount = Math.max(0, pendingCount - 1);
        notify();
      }
      finishNavigationIfUrlChanged();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installNavigationListeners, { once: true });
  } else {
    installNavigationListeners();
  }
}
