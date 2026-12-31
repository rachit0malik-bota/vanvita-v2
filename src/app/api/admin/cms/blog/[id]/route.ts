/**
 * PUT /api/admin/cms/blog/[id]  – upsert a blog post
 * DELETE /api/admin/cms/blog/[id] – delete a blog post
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { db, profiles } from '../../../../../../db';
import { eq } from 'drizzle-orm';
import { upsertPost, deletePost } from '../../../../../../server/cms';

const postSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  category: z.string().min(1),
  excerpt: z.string().min(1),
  content: z.string().min(1),
  coverImage: z.string().optional().default(''),
  coverAlt: z.string().optional().default(''),
  authorTeacherSlug: z.string().optional(),
  publishedDate: z.string().optional().default(''),
  readTime: z.string().optional().default(''),
  featured: z.boolean().optional().default(false),
  status: z.enum(['draft', 'published']).default('draft'),
});

async function getAdminUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('sb-access-token')?.value;
  if (!token) return null;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );

  const { data: { user } } = await supabase.auth.getUser(token);
  if (!user) return null;

  const profile = await db.select().from(profiles).where(eq(profiles.id, user.id)).limit(1).then((r) => r[0]);
  return profile?.role === 'admin' ? user.id : null;
}

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const userId = await getAdminUserId();
  if (!userId) return NextResponse.json({ message: 'Admin access required' }, { status: 403 });

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: 'Invalid data' }, { status: 400 });

  await upsertPost(id, parsed.data);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const userId = await getAdminUserId();
  if (!userId) return NextResponse.json({ message: 'Admin access required' }, { status: 403 });

  const { id } = await params;
  await deletePost(id);
  return NextResponse.json({ ok: true });
}
