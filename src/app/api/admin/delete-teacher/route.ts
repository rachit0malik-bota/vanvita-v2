/**
 * POST /api/admin/delete-teacher
 *
 * Admin-only soft-delete for a teacher account.
 *
 * What it does:
 *  - Sets deleted_at = NOW() and status = 'inactive' on the profile row
 *    (data is KEPT for audit — no physical row removal).
 *  - Bans the Supabase Auth user for ~100 years so they cannot log in.
 *
 * Body: { profileId: string (UUID) }
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { db, profiles } from '../../../../db';
import { eq } from 'drizzle-orm';
import { softDeleteTeacher } from '../../../../server/auth/session';

const bodySchema = z.object({
  profileId: z.string().trim().min(1).max(36),
});

export async function POST(request: NextRequest) {
  // ── Auth: must be admin ───────────────────────────────────────────────────
  const cookieStore = await cookies();
  const token = cookieStore.get('sb-access-token')?.value;

  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const caller = await db
    .select({ role: profiles.role })
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1)
    .then((r) => r[0]);

  if (!caller || caller.role !== 'admin') {
    return NextResponse.json({ message: 'Admin access required' }, { status: 403 });
  }

  // ── Validate body ─────────────────────────────────────────────────────────
  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: 'Invalid request body' }, { status: 400 });
  }

  const { profileId } = parsed.data;

  // ── Guard: cannot delete yourself ─────────────────────────────────────────
  if (profileId === user.id) {
    return NextResponse.json(
      { message: 'You cannot delete your own account.' },
      { status: 422 },
    );
  }

  // ── Guard: cannot delete another admin ────────────────────────────────────
  const target = await db
    .select({ role: profiles.role, deletedAt: profiles.deletedAt })
    .from(profiles)
    .where(eq(profiles.id, profileId))
    .limit(1)
    .then((r) => r[0]);

  if (!target) {
    return NextResponse.json({ message: 'Teacher not found' }, { status: 404 });
  }
  if (target.role === 'admin') {
    return NextResponse.json({ message: 'Cannot delete an admin account.' }, { status: 422 });
  }
  if (target.deletedAt) {
    return NextResponse.json({ message: 'Account is already deleted.' }, { status: 422 });
  }

  // ── Perform soft delete ───────────────────────────────────────────────────
  try {
    await softDeleteTeacher(profileId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[delete-teacher]', err);
    return NextResponse.json({ message: 'Failed to delete teacher.' }, { status: 500 });
  }
}
