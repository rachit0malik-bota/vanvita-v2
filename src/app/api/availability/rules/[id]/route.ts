/**
 * PUT /api/availability/rules/[id]    – update a weekly window (UTC HH:MM)
 * DELETE /api/availability/rules/[id] – remove a weekly window
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { db, availabilityRules, teachers } from '../../../../../db';
import { eq } from 'drizzle-orm';

const bodySchema = z.object({
  weekday: z.number().int().min(0).max(6).optional(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function getAuthUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('sb-access-token')?.value;
  if (!token) return null;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );
  const { data: { user } } = await supabase.auth.getUser(token);
  return user?.id ?? null;
}

async function getOwnedRule(id: string, userId: string) {
  const [rule] = await db.select().from(availabilityRules).where(eq(availabilityRules.id, id)).limit(1);
  if (!rule) return { error: NextResponse.json({ message: 'Not found' }, { status: 404 }) };

  const [teacher] = await db.select().from(teachers).where(eq(teachers.id, rule.teacherId)).limit(1);
  if (!teacher || teacher.profileId !== userId) {
    return { error: NextResponse.json({ message: 'Forbidden' }, { status: 403 }) };
  }

  return { rule };
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const userId = await getAuthUserId();
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const owned = await getOwnedRule(id, userId);
  if ('error' in owned && owned.error) return owned.error;

  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: 'Invalid request' }, { status: 400 });

  const { weekday, startTime, endTime } = parsed.data;
  await db
    .update(availabilityRules)
    .set({
      startTime,
      endTime,
      ...(weekday === undefined ? {} : { weekday }),
    })
    .where(eq(availabilityRules.id, id));

  const [rule] = await db.select().from(availabilityRules).where(eq(availabilityRules.id, id)).limit(1);
  return NextResponse.json({ rule });
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const userId = await getAuthUserId();
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const owned = await getOwnedRule(id, userId);
  if ('error' in owned && owned.error) return owned.error;

  await db.delete(availabilityRules).where(eq(availabilityRules.id, id));
  return NextResponse.json({ ok: true });
}
