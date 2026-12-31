/**
 * POST /api/availability/rules
 * Create a new availability rule for the authenticated teacher.
 * PUT /api/availability/rules
 * Replace the teacher's weekly windows.
 * Times are stored as UTC "HH:MM".
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { db, availabilityRules, teachers } from '../../../../db';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'crypto';

const windowSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
});

const bodySchema = windowSchema.extend({
  teacherId: z.string(),
});

const replaceSchema = z.object({
  teacherId: z.string(),
  windows: z.array(windowSchema),
});

async function getAuthUserId(request: NextRequest): Promise<string | null> {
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
  const userId = await getAuthUserId(request);
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: 'Invalid request' }, { status: 400 });

  const { teacherId, weekday, startTime, endTime } = parsed.data;

  // Verify the teacher belongs to this user
  const [teacher] = await db.select().from(teachers).where(eq(teachers.id, teacherId)).limit(1);
  if (!teacher || teacher.profileId !== userId) {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  const id = randomBytes(16).toString('hex');
  await db.insert(availabilityRules).values({ id, teacherId, weekday, startTime, endTime });

  const [rule] = await db.select().from(availabilityRules).where(eq(availabilityRules.id, id)).limit(1);

  return NextResponse.json({ rule });
}

/** Replace the teacher's weekly windows. Times are UTC "HH:MM". */
export async function PUT(request: NextRequest) {
  const userId = await getAuthUserId(request);
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = replaceSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: 'Invalid request' }, { status: 400 });

  const { teacherId, windows } = parsed.data;
  const [teacher] = await db.select().from(teachers).where(eq(teachers.id, teacherId)).limit(1);
  if (!teacher || teacher.profileId !== userId) {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  await db.delete(availabilityRules).where(eq(availabilityRules.teacherId, teacherId));

  if (windows.length > 0) {
    await db.insert(availabilityRules).values(
      windows.map((window) => ({
        id: randomBytes(16).toString('hex'),
        teacherId,
        weekday: window.weekday,
        startTime: window.startTime,
        endTime: window.endTime,
      })),
    );
  }

  const rules = await db
    .select()
    .from(availabilityRules)
    .where(eq(availabilityRules.teacherId, teacherId));

  return NextResponse.json({ rules });
}
