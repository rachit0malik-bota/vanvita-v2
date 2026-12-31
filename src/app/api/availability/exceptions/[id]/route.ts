/**
 * DELETE /api/availability/exceptions/[id] – remove a date exception
 */

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { db, availabilityExceptions, teachers } from '../../../../../db';
import { eq } from 'drizzle-orm';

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

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const userId = await getAuthUserId();
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const [exception] = await db
    .select()
    .from(availabilityExceptions)
    .where(eq(availabilityExceptions.id, id))
    .limit(1);

  if (!exception) return NextResponse.json({ message: 'Not found' }, { status: 404 });

  const [teacher] = await db.select().from(teachers).where(eq(teachers.id, exception.teacherId)).limit(1);
  if (!teacher || teacher.profileId !== userId) {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  await db.delete(availabilityExceptions).where(eq(availabilityExceptions.id, id));
  return NextResponse.json({ ok: true });
}
