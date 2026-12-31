import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import { db, bookings, teachers } from '../../../../db';
import { eq } from 'drizzle-orm';
import { updateBookingStatus } from '../../../../server/bookings';

const bodySchema = z.object({
  bookingId: z.string(),
  status: z.enum(['completed', 'no_show', 'cancelled']),
  teacherNotes: z.string().optional(),
});

export async function POST(request: NextRequest) {
  // Auth check
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('sb-access-token')?.value;

  if (!accessToken) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );

  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: 'Invalid request' }, { status: 400 });
  }

  const { bookingId, status, teacherNotes } = parsed.data;

  // Verify this booking belongs to this teacher (unless admin)
  const [booking] = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);

  if (!booking) {
    return NextResponse.json({ message: 'Booking not found' }, { status: 404 });
  }

  // Look up teacher ID for this user
  const [teacher] = await db.select().from(teachers).where(eq(teachers.profileId, user.id)).limit(1);

  if (!teacher || booking.teacherId !== teacher.id) {
    // Could also be an admin – they can update any booking, but we don't
    // have role info here without a DB query. For now, return 403.
    // TODO: add admin bypass check
    return NextResponse.json({ message: 'Not authorized to update this booking' }, { status: 403 });
  }

  await updateBookingStatus(bookingId, status as 'completed' | 'no_show', teacherNotes);

  return NextResponse.json({ ok: true });
}
