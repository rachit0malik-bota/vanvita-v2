/**
 * Database seed script.
 *
 * Usage (after setting DATABASE_URL in .env.local):
 *   npx tsx scripts/seed.ts
 *
 * What it seeds:
 *  - profiles + teachers  (from MASTER_TEACHERS in vanvitaData.ts)
 *  - availability_rules   (default Mon-Fri 07:00-20:00 local, stored as UTC)
 *  - programmes, yoga_styles, faqs, blog_posts, site_content  (from vanvitaData.ts)
 *
 * Safe to re-run: uses INSERT … ON CONFLICT DO NOTHING.
 */

import 'dotenv/config';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import {
  COACHING_DISCIPLINES,
  DEFAULT_SITE_CONTENT,
  FAQ_ITEMS,
  INITIAL_BLOG_POSTS,
  MASTER_TEACHERS,
  ONLINE_PROGRAMMES,
  YOGA_STYLES,
} from '../src/data/vanvitaData';
import { localWindowToUtc } from '../src/lib/availabilityTimezone';

// ---------------------------------------------------------------------------
// DB client (not the singleton — seed runs outside Next.js)
// ---------------------------------------------------------------------------
const url = process.env.DATABASE_URL;
if (!url) {
  console.error('❌  DATABASE_URL is not set in .env.local');
  process.exit(1);
}
const client = postgres(url, { prepare: false });
const db = drizzle(client);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function generateId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------
async function main() {
  console.log('🌱  Seeding VANVITA database…\n');

  // --- session_types is already seeded in 0000_initial_schema.sql ---

  // --- Teachers + Profiles ---
  console.log('  → teachers');
  for (const [i, t] of MASTER_TEACHERS.entries()) {
    const profileId = generateId('p');
    const teacherId = generateId('t');
    const slug = t.id; // already kebab-case

    await db.execute(sql`
      INSERT INTO profiles (id, role, full_name, email, active)
      VALUES (${profileId}, 'teacher', ${t.name}, ${`${slug}@vanvitawellbeing.com`}, true)
      ON CONFLICT (email) DO NOTHING
    `);

    // Look up the profile we just inserted (or already existed)
    const [profile] = await db.execute<{ id: string }>(sql`
      SELECT id FROM profiles WHERE email = ${`${slug}@vanvitawellbeing.com`} LIMIT 1
    `);

    if (!profile) continue;

    await db.execute(sql`
      INSERT INTO teachers (
        id, profile_id, slug, sort_order, is_public,
        role_title, base_city, timezone, lineage, languages, specialties,
        years_experience, availability_note, bio, image_url, image_alt
      ) VALUES (
        ${teacherId}, ${profile.id}, ${slug}, ${i}, true,
        ${t.role}, ${t.baseCity}, ${t.timezone}, ${t.lineage},
        ${JSON.stringify(t.languages)}, ${JSON.stringify(t.specialties)},
        ${t.yearsExperience}, ${t.availabilityNote}, ${t.bio}, ${t.imageUrl}, ${t.imageAlt}
      )
      ON CONFLICT (slug) DO NOTHING
    `);

    // Look up inserted teacher
    const [teacher] = await db.execute<{ id: string }>(sql`
      SELECT id FROM teachers WHERE slug = ${slug} LIMIT 1
    `);
    if (!teacher) continue;

    // Default availability: Mon-Fri 07:00-20:00 in the teacher's local timezone, stored as UTC
    for (const weekday of [0, 1, 2, 3, 4]) {
      const utc = localWindowToUtc(
        { weekday, startTime: '07:00', endTime: '20:00' },
        t.timezone,
      );
      await db.execute(sql`
        INSERT INTO availability_rules (teacher_id, weekday, start_time, end_time)
        VALUES (${teacher.id}, ${utc.weekday}, ${utc.startTime}, ${utc.endTime})
        ON CONFLICT DO NOTHING
      `);
    }
  }

  // --- Programmes ---
  console.log('  → programmes');
  for (const [i, p] of ONLINE_PROGRAMMES.entries()) {
    await db.execute(sql`
      INSERT INTO programmes (id, duration_tag, title, summary, format, ideal_for, tint, sort_order)
      VALUES (${p.id}, ${p.durationTag}, ${p.title}, ${p.summary}, ${p.format}, ${p.idealFor}, ${p.tint}, ${i})
      ON CONFLICT (id) DO NOTHING
    `);
  }

  // --- Yoga styles ---
  console.log('  → yoga_styles');
  for (const [i, s] of YOGA_STYLES.entries()) {
    await db.execute(sql`
      INSERT INTO yoga_styles (id, name, category, best_for, description, fits_programmes, recommended_teacher_slug, sort_order)
      VALUES (${s.id}, ${s.name}, ${s.category}, ${s.bestFor}, ${s.description}, ${s.fitsProgrammes}, ${s.recommendedMasterId || null}, ${i})
      ON CONFLICT (id) DO NOTHING
    `);
  }

  // --- FAQs ---
  console.log('  → faqs');
  for (const [i, f] of FAQ_ITEMS.entries()) {
    await db.execute(sql`
      INSERT INTO faqs (id, question, answer, sort_order)
      VALUES (${f.id}, ${f.question}, ${f.answer}, ${i})
      ON CONFLICT (id) DO NOTHING
    `);
  }

  // --- Blog posts ---
  console.log('  → blog_posts');
  for (const p of INITIAL_BLOG_POSTS) {
    await db.execute(sql`
      INSERT INTO blog_posts (
        id, title, slug, category, excerpt, content, cover_image, cover_alt,
        author_teacher_slug, published_date, read_time, featured, status
      ) VALUES (
        ${p.id}, ${p.title}, ${p.slug}, ${p.category}, ${p.excerpt}, ${p.content},
        ${p.coverImage}, ${p.coverAlt}, ${p.authorMasterId || null},
        ${p.publishedDate}, ${p.readTime}, ${p.featured ?? false},
        ${p.published ? 'published' : 'draft'}
      )
      ON CONFLICT (id) DO NOTHING
    `);
  }

  // --- Site content ---
  console.log('  → site_content');
  const sc = DEFAULT_SITE_CONTENT;
  const contentRows: Array<[string, Record<string, string>]> = [
    ['hero', {
      badge: sc.heroBadge,
      headlineStart: sc.heroHeadlineStart,
      headlineAccent: sc.heroHeadlineAccent,
      headlineEnd: sc.heroHeadlineEnd,
      subtitle: sc.heroSubtitle,
      primaryCta: sc.heroPrimaryCta,
      secondaryCta: sc.heroSecondaryCta,
    }],
    ['finder', {
      eyebrow: sc.finderEyebrow,
      titlePrefix: sc.finderTitlePrefix,
      titleAccent: sc.finderTitleAccent,
      titleSuffix: sc.finderTitleSuffix,
      subtitle: sc.finderSubtitle,
    }],
    ['directory', {
      eyebrow: sc.directoryEyebrow,
      titlePrefix: sc.directoryTitlePrefix,
      titleAccent: sc.directoryTitleAccent,
      titleSuffix: sc.directoryTitleSuffix,
    }],
    ['footer', {
      tagline: sc.footerTagline,
      script: sc.footerScript,
    }],
    ['contact', {
      email: sc.contactEmail,
      regions: sc.contactRegions,
    }],
  ];

  for (const [key, value] of contentRows) {
    await db.execute(sql`
      INSERT INTO site_content (key, value)
      VALUES (${key}, ${JSON.stringify(value)})
      ON CONFLICT (key) DO NOTHING
    `);
  }

  console.log('\n✅  Seed complete.');
  await client.end();
}

main().catch((err) => {
  console.error('❌  Seed failed:', err);
  client.end();
  process.exit(1);
});
