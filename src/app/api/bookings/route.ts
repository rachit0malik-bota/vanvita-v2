/**
 * POST /api/bookings
 *
 * Create a new booking. Called from the booking form on the public site.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createBooking, SlotTakenError } from '../../../server/bookings';
import { bookingLimiter } from '../../../lib/rateLimit';
import { sendBookingConfirmationToClient, sendBookingNotificationToTeacher } from '../../../server/email';
import { db, sessionTypes } from '../../../db';
import { eq } from 'drizzle-orm';
import { getZonedParts } from '../../../lib/availabilityTimezone';

const sessionTypeIds = ['free-intro', 'consultation', 'herway-pilot'] as const;

const bodySchema = z.object({
  sessionTypeId: z.enum(sessionTypeIds),
  startsAt: z.string().datetime(),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  clientEmail: z.string().email(),
  clientPhone: z.string().trim().min(7).max(30),
  clientDob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timezoneIana: z.string().min(1),
  timezoneCity: z.string().min(1),
  notes: z.string().max(1000).optional(),
  contextLabel: z.string().max(300).optional(),
  preferredTeacherSlug: z.string().trim().min(1).max(100),
});

function isPastDob(isoDate: string) {
  const dob = new Date(`${isoDate}T00:00:00.000Z`);
  if (Number.isNaN(dob.getTime())) return false;
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return dob < today;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const limit = bookingLimiter.check(ip);
  if (!limit.ok) {
    return NextResponse.json(
      { message: 'Too many booking attempts. Please wait a minute and try again.' },
      {
        status: 429,
        headers: { 'Retry-After': String(Math.ceil((limit.resetAt - Date.now()) / 1000)) },
      }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { message: 'Invalid booking data', errors: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (!isPastDob(parsed.data.clientDob)) {
    return NextResponse.json({ message: 'Please enter a valid date of birth.' }, { status: 400 });
  }

  const startsAt = new Date(parsed.data.startsAt);
  const slotDate = getZonedParts(startsAt, parsed.data.timezoneIana).date;
  const today = getZonedParts(new Date(), parsed.data.timezoneIana).date;
  if (slotDate <= today) {
    return NextResponse.json(
      { message: 'Please choose a date after today.' },
      { status: 400 },
    );
  }

  const clientName = `${parsed.data.firstName} ${parsed.data.lastName}`.trim();

  try {
    const result = await createBooking({
      sessionTypeId: parsed.data.sessionTypeId,
      startsAt: parsed.data.startsAt,
      clientName,
      clientEmail: parsed.data.clientEmail,
      clientPhone: parsed.data.clientPhone,
      clientDob: parsed.data.clientDob,
      timezoneIana: parsed.data.timezoneIana,
      timezoneCity: parsed.data.timezoneCity,
      notes: parsed.data.notes,
      contextLabel: parsed.data.contextLabel,
      preferredTeacherSlug: parsed.data.preferredTeacherSlug,
    });

    const [sessionType] = await db
      .select({ label: sessionTypes.label })
      .from(sessionTypes)
      .where(eq(sessionTypes.id, parsed.data.sessionTypeId))
      .limit(1);

    const sessionLabel = sessionType?.label ?? parsed.data.sessionTypeId;

    sendBookingConfirmationToClient({
      referenceCode: result.referenceCode,
      clientName,
      clientEmail: parsed.data.clientEmail,
      teacherName: result.teacherName,
      sessionLabel,
      startsAt: new Date(result.startsAt),
      endsAt: new Date(result.endsAt),
      timezoneIana: parsed.data.timezoneIana,
      timezoneCity: parsed.data.timezoneCity,
      joinUrl: result.joinUrl,
      manageToken: result.manageToken,
    }).catch((err) => console.error('[email:confirmation]', err));

    if (result.teacherEmail) {
      sendBookingNotificationToTeacher({
        referenceCode: result.referenceCode,
        teacherEmail: result.teacherEmail,
        teacherName: result.teacherName,
        clientName,
        clientEmail: parsed.data.clientEmail,
        sessionLabel,
        startsAt: new Date(result.startsAt),
        timezoneIana: result.teacherTimezone,
        notes: parsed.data.notes ?? '',
      }).catch((err) => console.error('[email:teacher]', err));
    }

    return NextResponse.json(
      {
        referenceCode: result.referenceCode,
        startsAt: result.startsAt,
        endsAt: result.endsAt,
        teacherName: result.teacherName,
        joinUrl: result.joinUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof SlotTakenError) {
      return NextResponse.json({ message: err.message }, { status: 409 });
    }
    console.error('[/api/bookings POST]', err);
    return NextResponse.json({ message: 'Booking failed. Please try again.' }, { status: 500 });
  }
}
