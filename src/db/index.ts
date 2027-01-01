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

type DbClient = ReturnType<typeof createClient>;

// Module-level singleton — instantiated lazily so importing `db` during a build
// or environment without DATABASE_URL does not throw before a query is executed.
const globalForDb = globalThis as unknown as { _vanvitaDb?: DbClient };

function getDb(): DbClient {
  if (!globalForDb._vanvitaDb) {
    globalForDb._vanvitaDb = createClient();
  }
  return globalForDb._vanvitaDb;
}

export const db: DbClient = new Proxy({} as DbClient, {
  get(_target, prop) {
    const client = getDb();
    const value = Reflect.get(client as object, prop, client);
    return typeof value === 'function' ? value.bind(client) : value;
  },
});

export * from './schema';
