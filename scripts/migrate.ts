import 'dotenv/config'; // loads .env automatically — no --env-file flag needed

/**
 * Flyway-compatible database migration runner.
 *
 * Implements the same flyway_schema_history table schema as real Flyway,
 * so this runner and the actual Flyway CLI can be used interchangeably —
 * they share the same migration state.
 *
 * File naming convention: V{version}__{description}.sql
 *   e.g. V1__initial_schema.sql
 *        V2__invite_status.sql
 *        V1.1__fix_indexes.sql
 *
 * Commands:
 *   migrate   – apply all pending migrations
 *   info      – show migration status table
 *   validate  – verify checksums of applied migrations
 *   repair    – delete failed migration entries
 *   baseline  – mark existing DB as already at the latest version (no SQL run)
 *
 * Usage:
 *   node --env-file=.env tsx scripts/migrate.ts migrate
 */

import postgres from 'postgres';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// ---------------------------------------------------------------------------
// CRC32 — IEEE 802.3 polynomial, same as Flyway (Java's java.util.zip.CRC32)
// ---------------------------------------------------------------------------
const CRC32_TABLE = (() => {
  const t = new Int32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? (0xedb88320 | 0) ^ (c >>> 1) : c >>> 1;
    }
    t[i] = c;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let crc = -1 | 0; // 0xFFFFFFFF as signed int32
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ CRC32_TABLE[(crc ^ buf[i]) & 0xff];
  }
  return (crc ^ -1) | 0; // flip bits → signed int32
}

// ---------------------------------------------------------------------------
// File helpers
// ---------------------------------------------------------------------------
interface Migration {
  version: string;      // "1", "2", "1.1" …
  versionParts: number[];
  description: string;  // "initial schema"
  script: string;       // "V1__initial_schema.sql"
  filepath: string;
  checksum: number;
  sql: string;
}

const MIGRATIONS_DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'migrations',
);

function loadMigrations(): Migration[] {
  if (!fs.existsSync(MIGRATIONS_DIR)) {
    throw new Error(`migrations/ directory not found at ${MIGRATIONS_DIR}`);
  }

  const files = fs.readdirSync(MIGRATIONS_DIR).filter((f) =>
    /^V\d+(\.\d+)*__[^/]+\.sql$/i.test(f),
  );

  return files
    .map((filename): Migration | null => {
      const m = filename.match(/^V(\d+(?:\.\d+)*)__(.+)\.sql$/i);
      if (!m) return null;

      const [, version, rawDesc] = m;
      const content = fs.readFileSync(path.join(MIGRATIONS_DIR, filename));

      return {
        version,
        versionParts: version.split('.').map(Number),
        description: rawDesc.replace(/_/g, ' '),
        script: filename,
        filepath: path.join(MIGRATIONS_DIR, filename),
        checksum: crc32(content),
        sql: content.toString('utf-8'),
      };
    })
    .filter((m): m is Migration => m !== null)
    .sort((a, b) => {
      const len = Math.max(a.versionParts.length, b.versionParts.length);
      for (let i = 0; i < len; i++) {
        const diff = (a.versionParts[i] ?? 0) - (b.versionParts[i] ?? 0);
        if (diff !== 0) return diff;
      }
      return 0;
    });
}

// ---------------------------------------------------------------------------
// flyway_schema_history DDL  (exact Flyway schema)
// ---------------------------------------------------------------------------
const CREATE_HISTORY_TABLE = `
  CREATE TABLE IF NOT EXISTS flyway_schema_history (
    installed_rank  INTEGER                     NOT NULL,
    version         VARCHAR(50),
    description     VARCHAR(200)                NOT NULL,
    type            VARCHAR(20)                 NOT NULL DEFAULT 'SQL',
    script          VARCHAR(1000)               NOT NULL,
    checksum        INTEGER,
    installed_by    VARCHAR(100)                NOT NULL DEFAULT current_user,
    installed_on    TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
    execution_time  INTEGER                     NOT NULL DEFAULT 0,
    success         BOOLEAN                     NOT NULL,
    CONSTRAINT flyway_schema_history_pk PRIMARY KEY (installed_rank)
  );
  CREATE INDEX IF NOT EXISTS flyway_schema_history_s_idx
    ON flyway_schema_history (success);
`;

// ---------------------------------------------------------------------------
// DB connection
// ---------------------------------------------------------------------------
function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set in environment');
  return postgres(url, {
    prepare: false,       // required for Supabase PgBouncer
    max: 1,
    idle_timeout: 10,
    connect_timeout: 20,
    onnotice: () => {},   // suppress NOTICE from CREATE IF NOT EXISTS etc.
  });
}

// ---------------------------------------------------------------------------
// COMMAND: migrate
// ---------------------------------------------------------------------------
async function cmdMigrate() {
  if (!process.env.DATABASE_URL) {
    console.log('⚠️  DATABASE_URL is not set — skipping database migrations.');
    return;
  }
  const sql = getDb();
  try {
    // Ensure history table exists
    await sql.unsafe(CREATE_HISTORY_TABLE);

    // Get current max installed_rank
    const [{ max_rank }] = await sql<[{ max_rank: number | null }]>`
      SELECT MAX(installed_rank) AS max_rank FROM flyway_schema_history
    `;
    let nextRank = (max_rank ?? 0) + 1;

    // Applied versions (success only)
    const applied = await sql<{ version: string }[]>`
      SELECT version FROM flyway_schema_history WHERE success = TRUE
    `;
    const appliedVersions = new Set(applied.map((r) => r.version));

    const all = loadMigrations();
    const pending = all.filter((m) => !appliedVersions.has(m.version));

    if (pending.length === 0) {
      console.log('✓ No pending migrations — database is up to date.');
      return;
    }

    console.log(`\nApplying ${pending.length} migration(s)…\n`);

    for (const m of pending) {
      process.stdout.write(`  → V${m.version}  ${m.description} … `);
      const start = Date.now();

      // Record as in-progress (success=false) first
      await sql`
        INSERT INTO flyway_schema_history
          (installed_rank, version, description, type, script, checksum, success)
        VALUES
          (${nextRank}, ${m.version}, ${m.description}, 'SQL', ${m.script}, ${m.checksum}, FALSE)
      `;

      try {
        await sql.unsafe(m.sql);
        const ms = Date.now() - start;

        // Mark success
        await sql`
          UPDATE flyway_schema_history
          SET success = TRUE, execution_time = ${ms}
          WHERE installed_rank = ${nextRank}
        `;

        console.log(`done (${ms}ms)`);
        nextRank++;
      } catch (err) {
        // Leave the failed row in history (repair clears it)
        console.error(`FAILED\n`);
        throw err;
      }
    }

    console.log(`\n✓ Successfully applied ${pending.length} migration(s).\n`);
  } finally {
    await sql.end();
  }
}

// ---------------------------------------------------------------------------
// COMMAND: info
// ---------------------------------------------------------------------------
async function cmdInfo() {
  const sql = getDb();
  try {
    await sql.unsafe(CREATE_HISTORY_TABLE);

    const history = await sql<{
      version: string;
      description: string;
      script: string;
      installed_on: Date;
      execution_time: number;
      success: boolean;
    }[]>`
      SELECT version, description, script, installed_on, execution_time, success
      FROM flyway_schema_history
      ORDER BY installed_rank
    `;

    const historyMap = new Map(history.map((r) => [r.version, r]));
    const all = loadMigrations();
    const allVersions = new Set(all.map((m) => m.version));

    // Also include any versions in history that no longer have a file (deleted/renamed)
    for (const r of history) {
      if (!allVersions.has(r.version)) {
        all.push({
          version: r.version,
          versionParts: r.version.split('.').map(Number),
          description: r.description,
          script: r.script,
          filepath: '(file missing)',
          checksum: 0,
          sql: '',
        });
      }
    }

    all.sort((a, b) => {
      const len = Math.max(a.versionParts.length, b.versionParts.length);
      for (let i = 0; i < len; i++) {
        const diff = (a.versionParts[i] ?? 0) - (b.versionParts[i] ?? 0);
        if (diff !== 0) return diff;
      }
      return 0;
    });

    const col = (s: string | number, w: number) =>
      String(s).padEnd(w).slice(0, w);

    console.log('');
    console.log(
      col('Version', 10) +
      col('Description', 32) +
      col('Status', 12) +
      col('Applied on', 22) +
      col('Time', 8),
    );
    console.log('─'.repeat(84));

    for (const m of all) {
      const h = historyMap.get(m.version);
      let status: string;
      let when = '';
      let ms = '';

      if (!h) {
        status = 'Pending';
      } else if (!h.success) {
        status = 'Failed';
        when = h.installed_on.toISOString().slice(0, 19).replace('T', ' ');
        ms = `${h.execution_time}ms`;
      } else {
        status = 'Applied';
        when = h.installed_on.toISOString().slice(0, 19).replace('T', ' ');
        ms = `${h.execution_time}ms`;
      }

      const statusColored =
        status === 'Applied' ? `\x1b[32m${status}\x1b[0m` :
        status === 'Failed'  ? `\x1b[31m${status}\x1b[0m` :
        `\x1b[33m${status}\x1b[0m`;

      console.log(
        col(`V${m.version}`, 10) +
        col(m.description, 32) +
        statusColored.padEnd(12 + 9) + // 9 = escape seq overhead
        col(when, 22) +
        col(ms, 8),
      );
    }
    console.log('');
  } finally {
    await sql.end();
  }
}

// ---------------------------------------------------------------------------
// COMMAND: validate
// ---------------------------------------------------------------------------
async function cmdValidate() {
  const sql = getDb();
  try {
    const history = await sql<{ version: string; script: string; checksum: number }[]>`
      SELECT version, script, checksum
      FROM flyway_schema_history
      WHERE success = TRUE AND type = 'SQL'
      ORDER BY installed_rank
    `.catch(() => [] as { version: string; script: string; checksum: number }[]);

    const all = loadMigrations();
    const fileMap = new Map(all.map((m) => [m.version, m]));

    let errors = 0;
    for (const h of history) {
      const m = fileMap.get(h.version);
      if (!m) {
        console.error(`✗ V${h.version} (${h.script}): file is missing`);
        errors++;
        continue;
      }
      if (m.checksum !== h.checksum) {
        console.error(
          `✗ V${m.version} (${m.script}): checksum mismatch\n` +
          `    DB has: ${h.checksum}\n` +
          `    File:   ${m.checksum}`,
        );
        errors++;
      }
    }

    if (errors === 0) {
      console.log(`✓ Validated ${history.length} migration(s) — all checksums match.`);
    } else {
      console.error(`\n✗ ${errors} validation error(s). Run 'migrate:repair' if files were intentionally changed.`);
      process.exit(1);
    }
  } finally {
    await sql.end();
  }
}

// ---------------------------------------------------------------------------
// COMMAND: repair
// ---------------------------------------------------------------------------
async function cmdRepair() {
  const sql = getDb();
  try {
    const { count } = await sql<[{ count: number }]>`
      SELECT COUNT(*) AS count FROM flyway_schema_history WHERE success = FALSE
    `.then(([r]) => r);

    if (Number(count) === 0) {
      console.log('✓ No failed migrations to repair.');
      return;
    }

    await sql`DELETE FROM flyway_schema_history WHERE success = FALSE`;
    console.log(`✓ Removed ${count} failed migration record(s). Re-run migrate to retry.`);
  } finally {
    await sql.end();
  }
}

// ---------------------------------------------------------------------------
// COMMAND: baseline  [version]
// ---------------------------------------------------------------------------
async function cmdBaseline(targetVersion?: string) {
  const sql = getDb();
  try {
    await sql.unsafe(CREATE_HISTORY_TABLE);

    const all = loadMigrations();
    if (all.length === 0) {
      console.log('No migration files found in migrations/');
      return;
    }

    // Default: baseline at the highest version available
    const latestVersion = targetVersion ?? all[all.length - 1].version;
    const toBaseline = all.filter((m) => {
      const len = Math.max(m.versionParts.length, latestVersion.split('.').length);
      const targetParts = latestVersion.split('.').map(Number);
      for (let i = 0; i < len; i++) {
        const diff = (m.versionParts[i] ?? 0) - (targetParts[i] ?? 0);
        if (diff <= 0) return true;
        return false;
      }
      return true;
    });

    // Check which are already recorded
    const existing = await sql<{ version: string }[]>`
      SELECT version FROM flyway_schema_history
    `;
    const existingVersions = new Set(existing.map((r) => r.version));

    const [{ max_rank }] = await sql<[{ max_rank: number | null }]>`
      SELECT MAX(installed_rank) AS max_rank FROM flyway_schema_history
    `;
    let nextRank = (max_rank ?? 0) + 1;

    let baselined = 0;
    for (const m of toBaseline) {
      if (existingVersions.has(m.version)) continue;
      await sql`
        INSERT INTO flyway_schema_history
          (installed_rank, version, description, type, script, checksum, execution_time, success)
        VALUES
          (${nextRank}, ${m.version}, ${m.description}, 'BASELINE', ${m.script}, ${m.checksum}, 0, TRUE)
      `;
      console.log(`  ✓ Baselined V${m.version}  ${m.description}`);
      nextRank++;
      baselined++;
    }

    if (baselined === 0) {
      console.log('Nothing to baseline — all versions already tracked.');
    } else {
      console.log(`\nBaselined ${baselined} migration(s) up to V${latestVersion}.`);
      console.log('Future migrations will be applied normally.\n');
    }
  } finally {
    await sql.end();
  }
}

// ---------------------------------------------------------------------------
// CLI entry point
// ---------------------------------------------------------------------------
const command = process.argv[2] ?? 'info';
const arg     = process.argv[3];

const COMMANDS: Record<string, () => Promise<void>> = {
  migrate:  cmdMigrate,
  info:     cmdInfo,
  validate: cmdValidate,
  repair:   cmdRepair,
  baseline: () => cmdBaseline(arg),
};

if (!COMMANDS[command]) {
  console.error(`Unknown command: ${command}`);
  console.error(`Available: ${Object.keys(COMMANDS).join(', ')}`);
  process.exit(1);
}

COMMANDS[command]().catch((err) => {
  console.error('\n✗ Migration error:', err instanceof Error ? err.message : err);
  process.exit(1);
});
