# Database Migrations

This project uses a **Flyway-compatible** migration runner (`scripts/migrate.ts`).  
Drizzle ORM is kept for all runtime queries. Migrations are managed here, separately.

## File naming convention

```
V{version}__{description}.sql
```

| Part | Rule | Example |
|---|---|---|
| `V` | Capital V prefix | `V` |
| `{version}` | Integer or dot-separated integers | `1`, `2`, `1.1` |
| `__` | **Two** underscores | `__` |
| `{description}` | Words separated by underscores | `invite_status` |
| `.sql` | Lowercase extension | `.sql` |

✅ Valid: `V1__initial_schema.sql`, `V2__invite_status.sql`, `V2.1__fix_index.sql`  
❌ Invalid: `v1__schema.sql` (lowercase V), `V1_schema.sql` (one underscore)

## npm scripts

```bash
# Apply all pending migrations
npm run migrate

# Show status of all migrations
npm run migrate:info

# Verify checksums of applied migrations haven't changed
npm run migrate:validate

# Remove failed migration records (so they can be retried)
npm run migrate:repair

# Baseline an existing database (mark all current migrations as applied without running them)
npm run migrate:baseline
```

## Creating a new migration

1. Create a new file in `migrations/` with the next version number:

```bash
# Example: adding a new column
touch migrations/V3__add_teacher_bio_v2.sql
```

2. Write your SQL — always use `IF NOT EXISTS` / `IF EXISTS` for safety:

```sql
-- V3__add_teacher_bio_v2.sql
ALTER TABLE teachers
  ADD COLUMN IF NOT EXISTS bio_v2 TEXT NOT NULL DEFAULT '';
```

3. Test locally:

```bash
npm run migrate:info     # see it listed as Pending
npm run migrate          # apply it
npm run migrate:validate # confirm checksum stored correctly
```

4. Commit the file. It will be applied automatically on the next Vercel deploy.

## ⚠️ Rules — NEVER do these

| Rule | Reason |
|---|---|
| Never edit an applied migration file | Checksum will mismatch → `validate` fails → deploy blocked |
| Never delete an applied migration file | History row loses its file reference |
| Never rename an applied migration file | Same as editing — checksum breaks |
| Never use the same version number twice | Runner will skip one silently |

If you must fix a mistake in an already-applied migration, **create a new migration** (e.g. `V2.1__fix_invite_status.sql`) that corrects it.

## First-time setup on an existing database

If the database already has the schema applied (e.g. via Supabase SQL Editor), use baseline:

```bash
# Mark all migrations as applied without running them
npm run migrate:baseline

# Confirm
npm run migrate:info
```

Future migrations will apply normally from the next version onwards.

## How it works

The runner maintains a `flyway_schema_history` table in your database — the **exact same schema** as the real Flyway CLI. This means:

- Each migration runs **exactly once** (tracked by version + checksum)
- Migrations run in **version order**
- Failed migrations are recorded — fix the SQL, run `migrate:repair`, then `migrate` again
- If you ever install the real [Flyway CLI](https://flywaydb.org/), it will read the same history table

## Deployment (Vercel)

`vercel.json` has `"buildCommand": "npm run migrate && next build"`.  
Every deploy automatically applies pending migrations **before** the new code goes live.

The `DATABASE_URL` env var must be set in Vercel project settings (use the **direct** connection string, not the pooler — migrations need DDL which PgBouncer transaction mode doesn't support).
