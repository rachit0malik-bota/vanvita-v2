/**
 * CMS service – blog posts, programmes, yoga styles, FAQs, site content.
 * Public reads are cached with Next.js tags.
 * Admin writes call revalidateTag so the cache is refreshed.
 */

import { and, asc, eq } from 'drizzle-orm';
import { revalidateTag, unstable_cache as nextCache } from 'next/cache';
import {
  blogPosts,
  db,
  faqs,
  programmes,
  siteContent,
  yogaStyles,
} from '../../db';

// ---------------------------------------------------------------------------
// Blog
// ---------------------------------------------------------------------------

export const getPublishedPosts = nextCache(
  async () =>
    db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.status, 'published'))
      .orderBy(asc(blogPosts.createdAt)),
  ['published-blog-posts'],
  { tags: ['blog'], revalidate: 60 }
);

export const getPostBySlug = nextCache(
  async (slug: string) => {
    const [post] = await db
      .select()
      .from(blogPosts)
      .where(and(eq(blogPosts.slug, slug), eq(blogPosts.status, 'published')))
      .limit(1);
    return post ?? null;
  },
  ['blog-post-by-slug'],
  { tags: ['blog'], revalidate: 60 }
);

export async function getAllPostsAdmin() {
  return db.select().from(blogPosts).orderBy(asc(blogPosts.createdAt));
}

export async function upsertPost(id: string, data: Partial<typeof blogPosts.$inferInsert>) {
  await db
    .insert(blogPosts)
    .values({ id, ...data } as typeof blogPosts.$inferInsert)
    .onConflictDoUpdate({ target: blogPosts.id, set: data });
  revalidateTag('blog', { expire: 0 });
}

export async function deletePost(id: string) {
  await db.delete(blogPosts).where(eq(blogPosts.id, id));
  revalidateTag('blog', { expire: 0 });
}

// ---------------------------------------------------------------------------
// Programmes
// ---------------------------------------------------------------------------

export const getProgrammes = nextCache(
  async () =>
    db
      .select()
      .from(programmes)
      .where(eq(programmes.active, true))
      .orderBy(asc(programmes.sortOrder)),
  ['programmes'],
  { tags: ['cms'], revalidate: 300 }
);

export async function upsertProgramme(id: string, data: Partial<typeof programmes.$inferInsert>) {
  await db
    .insert(programmes)
    .values({ id, ...data } as typeof programmes.$inferInsert)
    .onConflictDoUpdate({ target: programmes.id, set: data });
  revalidateTag('cms', { expire: 0 });
}

export async function deleteProgramme(id: string) {
  await db.delete(programmes).where(eq(programmes.id, id));
  revalidateTag('cms', { expire: 0 });
}

// ---------------------------------------------------------------------------
// Yoga styles
// ---------------------------------------------------------------------------

export const getYogaStyles = nextCache(
  async () =>
    db
      .select()
      .from(yogaStyles)
      .where(eq(yogaStyles.active, true))
      .orderBy(asc(yogaStyles.sortOrder)),
  ['yoga-styles'],
  { tags: ['cms'], revalidate: 300 }
);

export async function upsertYogaStyle(id: string, data: Partial<typeof yogaStyles.$inferInsert>) {
  await db
    .insert(yogaStyles)
    .values({ id, ...data } as typeof yogaStyles.$inferInsert)
    .onConflictDoUpdate({ target: yogaStyles.id, set: data });
  revalidateTag('cms', { expire: 0 });
}

export async function deleteYogaStyle(id: string) {
  await db.delete(yogaStyles).where(eq(yogaStyles.id, id));
  revalidateTag('cms', { expire: 0 });
}

// ---------------------------------------------------------------------------
// FAQs
// ---------------------------------------------------------------------------

export const getFaqs = nextCache(
  async () =>
    db
      .select()
      .from(faqs)
      .where(eq(faqs.active, true))
      .orderBy(asc(faqs.sortOrder)),
  ['faqs'],
  { tags: ['cms'], revalidate: 300 }
);

export async function upsertFaq(id: string, data: Partial<typeof faqs.$inferInsert>) {
  await db
    .insert(faqs)
    .values({ id, ...data } as typeof faqs.$inferInsert)
    .onConflictDoUpdate({ target: faqs.id, set: data });
  revalidateTag('cms', { expire: 0 });
}

export async function deleteFaq(id: string) {
  await db.delete(faqs).where(eq(faqs.id, id));
  revalidateTag('cms', { expire: 0 });
}

// ---------------------------------------------------------------------------
// Site content
// ---------------------------------------------------------------------------

export const getSiteContent = nextCache(
  async (key: string) => {
    const [row] = await db
      .select()
      .from(siteContent)
      .where(eq(siteContent.key, key))
      .limit(1);
    return (row?.value ?? {}) as Record<string, string>;
  },
  ['site-content'],
  { tags: ['site-content'], revalidate: 600 }
);

export async function upsertSiteContent(key: string, value: Record<string, string>) {
  await db
    .insert(siteContent)
    .values({ key, value })
    .onConflictDoUpdate({ target: siteContent.key, set: { value, updatedAt: new Date() } });
  revalidateTag('site-content', { expire: 0 });
}
