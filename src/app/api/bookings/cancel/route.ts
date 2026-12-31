import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { cancelBooking } from '../../../../server/bookings';

const bodySchema = z.object({
  referenceCode: z.string(),
  manageToken: z.string(),
  reason: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: 'Invalid request' }, { status: 400 });
  }

  const { referenceCode, manageToken, reason } = parsed.data;

  try {
    await cancelBooking(referenceCode, reason ?? 'Cancelled by client', manageToken);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === 'Invalid manage token') {
        return NextResponse.json({ message: 'Invalid or expired manage link.' }, { status: 403 });
      }
      if (err.message === 'Booking not found') {
        return NextResponse.json({ message: 'Booking not found.' }, { status: 404 });
      }
    }
    console.error('[/api/bookings/cancel]', err);
    return NextResponse.json({ message: 'Could not cancel booking.' }, { status: 500 });
  }
}
