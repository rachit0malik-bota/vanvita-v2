/**
 * POST /api/availability/exceptions
 * Create a new availability exception.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { db, availabilityExceptions, teachers } from '../../../../db';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'crypto';

const bodySchema = z.object({
  teacherId: z.string(),
  kind: z.enum(['blocked', 'extra']),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  endTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  note: z.string().max(300).optional(),
});

async function getAuthUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('sb-access-token')?.value;
  if (!token) return null;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );
  const { data: { user } } = await supabase.auth.getUser(token);
  return user?.id ?? null;
}

export async function POST(request: NextRequest) {
  const userId = await getAuthUserId();
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: 'Invalid request' }, { status: 400 });

  const { teacherId, kind, date, startTime, endTime, note } = parsed.data;

  const [teacher] = await db.select().from(teachers).where(eq(teachers.id, teacherId)).limit(1);
  if (!teacher || teacher.profileId !== userId) {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  const id = randomBytes(16).toString('hex');
  await db.insert(availabilityExceptions).values({
    id, teacherId, kind, date,
    startTime: startTime ?? null,
    endTime: endTime ?? null,
    note: note ?? null,
  });

  const [exception] = await db
    .select()
    .from(availabilityExceptions)
    .where(eq(availabilityExceptions.id, id))
    .limit(1);

  return NextResponse.json({ exception });
}
