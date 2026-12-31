import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { db, profiles } from '../../../../db';
import { eq } from 'drizzle-orm';
import { inviteTeacher } from '../../../../server/auth/session';

const bodySchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(1).max(200),
});

export async function POST(request: NextRequest) {
  // Check caller is admin
  const cookieStore = await cookies();
  const token = cookieStore.get('sb-access-token')?.value;

  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const caller = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1)
    .then((r) => r[0]);

  if (!caller || caller.role !== 'admin') {
    return NextResponse.json({ message: 'Admin access required' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: 'Invalid request' }, { status: 400 });
  }

  try {
    await inviteTeacher(parsed.data.email, parsed.data.fullName);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[admin/invite-teacher]', err);
    return NextResponse.json(
      { message: err instanceof Error ? err.message : 'Failed to send invitation.' },
      { status: 500 }
    );
  }
}
