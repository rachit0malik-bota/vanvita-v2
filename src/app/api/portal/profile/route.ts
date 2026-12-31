/**
 * PUT /api/portal/profile
 * Update the signed-in teacher's own public profile.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { revalidateTag } from 'next/cache';
import { eq } from 'drizzle-orm';
import { db, profiles, teachers } from '../../../../db';
import { getPortalTeacher } from '../../../../server/teachers';

const stringList = z.array(z.string().trim().min(1).max(120)).max(20);

const bodySchema = z.object({
  fullName: z.string().trim().min(1).max(200),
  yearsExperience: z.number().int().min(0).max(80),
  roleTitle: z.string().trim().min(1).max(200),
  baseCity: z.string().trim().min(1).max(100),
  languages: stringList,
  lineage: z.string().trim().max(300),
  bio: z.string().trim().max(4000),
  certifications: stringList,
  specialties: stringList,
  imageUrl: z.string().trim().max(500),
});

async function getAuthUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('sb-access-token')?.value;
  if (!token) return null;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );
  const {
    data: { user },
  } = await supabase.auth.getUser(token);
  return user?.id ?? null;
}

function uniqueList(values: string[]) {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

export async function PUT(request: NextRequest) {
  const userId = await getAuthUserId();
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const [profile] = await db.select().from(profiles).where(eq(profiles.id, userId)).limit(1);
  if (!profile || profile.deletedAt) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const teacher = await getPortalTeacher(profile);
  if (!teacher) return NextResponse.json({ message: 'Teacher profile not found' }, { status: 404 });

  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: 'Invalid request' }, { status: 400 });

  const data = parsed.data;
  const now = new Date();

  await db
    .update(profiles)
    .set({ fullName: data.fullName, updatedAt: now })
    .where(eq(profiles.id, userId));

  await db
    .update(teachers)
    .set({
      roleTitle: data.roleTitle,
      baseCity: data.baseCity,
      lineage: data.lineage,
      languages: uniqueList(data.languages),
      specialties: uniqueList(data.specialties),
      certifications: uniqueList(data.certifications),
      yearsExperience: data.yearsExperience,
      bio: data.bio,
      imageUrl: data.imageUrl,
      updatedAt: now,
    })
    .where(eq(teachers.id, teacher.id));

  revalidateTag('teachers', { expire: 0 });

  return NextResponse.json({ ok: true });
}
