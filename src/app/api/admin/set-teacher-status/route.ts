/**
 * POST /api/admin/set-teacher-status
 * Admin-only: set a teacher's profile status to 'active' or 'inactive'.
 * A pending teacher cannot be set to active here — they must accept their invite.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { db, profiles } from '../../../../db';
import { eq } from 'drizzle-orm';
import { requireAdmin, setProfileStatus } from '../../../../server/auth/session';

const bodySchema = z.object({
  profileId: z.string().trim().min(1).max(36),
  status: z.enum(['active', 'inactive']),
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
    return NextResponse.json({ message: 'Invalid request' }, { status: 400 });
  }

  const { profileId, status } = parsed.data;

  // ── Guard: cannot manually set a pending teacher to active ───────────────
  const target = await db
    .select({ status: profiles.status, role: profiles.role })
    .from(profiles)
    .where(eq(profiles.id, profileId))
    .limit(1)
    .then((r) => r[0]);

  if (!target) {
    return NextResponse.json({ message: 'Teacher not found' }, { status: 404 });
  }
  if (target.status === 'pending' && status === 'active') {
    return NextResponse.json(
      { message: 'Cannot activate a pending account — the teacher must accept their invite first.' },
      { status: 422 },
    );
  }
  if (target.role === 'admin' && status === 'inactive') {
    return NextResponse.json(
      { message: 'Cannot deactivate an admin account.' },
      { status: 422 },
    );
  }

  try {
    await setProfileStatus(profileId, status);
    return NextResponse.json({ ok: true, status });
  } catch (err) {
    console.error('[set-teacher-status]', err);
    return NextResponse.json({ message: 'Failed to update status.' }, { status: 500 });
  }
}
