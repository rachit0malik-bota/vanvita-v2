/**
 * Booking service – create, cancel, reschedule, query.
 */

import { and, desc, eq, gte, inArray, lte } from 'drizzle-orm';
import { createHmac, randomBytes } from 'crypto';
import { bookings, db, sessionTypes, teachers, profiles } from '../../db';
import { findAvailableTeacher } from '../slots';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CreateBookingInput {
  sessionTypeId: string;
  startsAt: string; // ISO UTC
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  clientDob?: string;
  timezoneIana: string;
  timezoneCity: string;
  notes?: string;
  contextLabel?: string;
  preferredTeacherSlug?: string;
}

export interface BookingResult {
  referenceCode: string;
  startsAt: string;
  endsAt: string;
  teacherId: string;
  teacherName: string;
  teacherEmail: string | null;
  teacherTimezone: string;
  joinUrl: string | null;
  manageToken: string; // raw (unhashed) token – sent by email, never stored
}

// ---------------------------------------------------------------------------
// Reference code generator
// ---------------------------------------------------------------------------
function generateRefCode(): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I/O confusion
  const digits = '23456789';
  const prefix = Array.from({ length: 2 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
  const num = Array.from({ length: 4 }, () => digits[Math.floor(Math.random() * digits.length)]).join('');
  return `VV-${prefix}${num}`;
}

// ---------------------------------------------------------------------------
// Manage-token helpers (HMAC-SHA256 so we can verify without bcrypt in edge)
// ---------------------------------------------------------------------------
function generateManageToken(): { raw: string; hash: string } {
  const raw = randomBytes(24).toString('hex');
  const secret = process.env.AUTH_SECRET ?? 'dev-secret';
  const hash = createHmac('sha256', secret).update(raw).digest('hex');
  return { raw, hash };
}

export function verifyManageToken(raw: string, hash: string): boolean {
  const secret = process.env.AUTH_SECRET ?? 'dev-secret';
  const expected = createHmac('sha256', secret).update(raw).digest('hex');
  return expected === hash;
}

// ---------------------------------------------------------------------------
// createBooking
// ---------------------------------------------------------------------------
export async function createBooking(input: CreateBookingInput): Promise<BookingResult> {
  const [sessionType] = await db
    .select()
    .from(sessionTypes)
    .where(eq(sessionTypes.id, input.sessionTypeId as 'free-intro'))
    .limit(1);

  if (!sessionType) throw new Error('Unknown session type');

  const startsAt = new Date(input.startsAt);
  const endsAt = new Date(startsAt.getTime() + sessionType.durationMinutes * 60 * 1000);

  // Find teacher (auto-assign with optional preference)
  const teacherId = await findAvailableTeacher(
    startsAt,
    endsAt,
    input.preferredTeacherSlug,
    input.sessionTypeId,
  );
  if (!teacherId) {
    throw new SlotTakenError('No teacher available at the requested time. Please choose another slot.');
  }

  const teacher = await db
    .select({
      id: teachers.id,
      name: profiles.fullName,
      email: profiles.email,
      timezone: teachers.timezone,
      joinUrl: teachers.defaultMeetingUrl,
    })
    .from(teachers)
    .innerJoin(profiles, eq(teachers.profileId, profiles.id))
    .where(eq(teachers.id, teacherId))
    .limit(1)
    .then((r) => r[0]);

  const { raw: manageToken, hash: manageTokenHash } = generateManageToken();
  const referenceCode = generateRefCode();

  try {
    await db.insert(bookings).values({
      referenceCode,
      sessionTypeId: input.sessionTypeId as 'free-intro',
      teacherId,
      preferredTeacherId: teacherId,
      startsAt,
      endsAt,
      status: 'confirmed',
      clientName: input.clientName,
      clientEmail: input.clientEmail,
      clientPhone: input.clientPhone ?? undefined,
      clientDob: input.clientDob ?? undefined,
      timezoneIana: input.timezoneIana,
      timezoneCity: input.timezoneCity,
      notes: input.notes ?? '',
      contextLabel: input.contextLabel ?? undefined,
      joinUrl: teacher?.joinUrl ?? undefined,
      manageTokenHash,
    });
  } catch (err: unknown) {
    // Postgres exclusion constraint violation
    if (err instanceof Error && err.message.includes('bookings_no_overlap')) {
      throw new SlotTakenError('This slot was just taken. Please choose another time.');
    }
    throw err;
  }

  return {
    referenceCode,
    startsAt: startsAt.toISOString(),
    endsAt: endsAt.toISOString(),
    teacherId,
    teacherName: teacher?.name ?? 'Your VANVITA Teacher',
    teacherEmail: teacher?.email ?? null,
    teacherTimezone: teacher?.timezone ?? 'UTC',
    joinUrl: teacher?.joinUrl ?? null,
    manageToken,
  };
}

// ---------------------------------------------------------------------------
// cancelBooking (by manage token or by teacher/admin)
// ---------------------------------------------------------------------------
export async function cancelBooking(
  referenceCode: string,
  reason: string,
  manageToken?: string
): Promise<void> {
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.referenceCode, referenceCode))
    .limit(1);

  if (!booking) throw new Error('Booking not found');
  if (booking.status === 'cancelled') return; // already done

  if (manageToken) {
    if (!booking.manageTokenHash || !verifyManageToken(manageToken, booking.manageTokenHash)) {
      throw new Error('Invalid manage token');
    }
  }

  await db
    .update(bookings)
    .set({ status: 'cancelled', cancelledAt: new Date(), cancelReason: reason })
    .where(eq(bookings.referenceCode, referenceCode));
}

// ---------------------------------------------------------------------------
// getBookingsForTeacher (portal – not cached)
// ---------------------------------------------------------------------------
export async function getBookingsForTeacher(teacherId: string, upcoming = true) {
  const now = new Date();
  return db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.teacherId, teacherId),
        inArray(bookings.status, ['confirmed', 'completed', 'no_show'] as const),
        upcoming ? gte(bookings.startsAt, now) : lte(bookings.endsAt, now)
      )
    )
    .orderBy(upcoming ? bookings.startsAt : desc(bookings.startsAt));
}

// ---------------------------------------------------------------------------
// getBookingByReference (for manage link)
// ---------------------------------------------------------------------------
export async function getBookingByReference(referenceCode: string) {
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.referenceCode, referenceCode))
    .limit(1);
  return booking ?? null;
}

// ---------------------------------------------------------------------------
// updateBookingStatus (teacher / admin)
// ---------------------------------------------------------------------------
export async function updateBookingStatus(
  bookingId: string,
  status: 'completed' | 'no_show' | 'cancelled',
  teacherNotes?: string
) {
  await db
    .update(bookings)
    .set({
      status,
      teacherNotes: teacherNotes ?? undefined,
      ...(status === 'cancelled' ? { cancelledAt: new Date() } : {}),
    })
    .where(eq(bookings.id, bookingId));
}

// ---------------------------------------------------------------------------
// Custom error
// ---------------------------------------------------------------------------
export class SlotTakenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SlotTakenError';
  }
}
