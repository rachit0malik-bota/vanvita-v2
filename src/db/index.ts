/**
 * Drizzle database client.
 *
 * Uses the `postgres` driver (postgres.js) with `prepare: false` to stay
 * compatible with Supabase's transaction-mode PgBouncer pooler.
 *
 * The `db` singleton is safe to import in server components, server actions,
 * and route handlers. Never import this in client ("use client") code.
 */

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      'DATABASE_URL is not set. Add it to .env.local for development or to your Vercel environment.'
    );
  }
  const sql = postgres(url, {
    prepare: false,  // required when using PgBouncer / Supabase Pooler
    max: 10,
  });
  return drizzle(sql, { schema, logger: process.env.NODE_ENV === 'development' });
}

// Module-level singleton — Next.js caches module state between requests in
// production. In development the module may be re-evaluated by HMR, but that's
// fine since we're not in a hot-reload-sensitive path.
const globalForDb = globalThis as unknown as { _vanvitaDb?: ReturnType<typeof createClient> };

export const db = globalForDb._vanvitaDb ?? createClient();

if (process.env.NODE_ENV !== 'production') {
  globalForDb._vanvitaDb = db;
}

export * from './schema';
