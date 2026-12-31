/**
 * GET /api/cron/reminders
 *
 * Sends session reminders:
 *  - 24h before: "Your session is tomorrow"
 *  - 1h before:  "Your session starts in 1 hour"
 *
 * Protected by CRON_SECRET header.
 * Configure in Vercel: set CRON_SECRET env var and add to vercel.json.
 * Hobby plans only allow daily cron; Pro can use hourly (`0 * * * *`).
 *   { "crons": [{ "path": "/api/cron/reminders", "schedule": "0 9 * * *" }] }
 */

import { NextRequest, NextResponse } from 'next/server';
import { and, between, eq, inArray } from 'drizzle-orm';
import { db, bookings, teachers, profiles, sessionTypes } from '../../../../db';
import { sendSessionReminder } from '../../../../server/email';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  // Auth: Vercel sends Authorization: Bearer <CRON_SECRET>
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const auth = request.headers.get('authorization');
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
  }

  const now = new Date();
  const sent: string[] = [];

  // --- 24h reminders ---
  const target24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const window24hStart = new Date(target24h.getTime() - 15 * 60 * 1000); // ±15 min
  const window24hEnd = new Date(target24h.getTime() + 15 * 60 * 1000);

  // --- 1h reminders ---
  const target1h = new Date(now.getTime() + 60 * 60 * 1000);
  const window1hStart = new Date(target1h.getTime() - 10 * 60 * 1000); // ±10 min
  const window1hEnd = new Date(target1h.getTime() + 10 * 60 * 1000);

  async function sendRemindersForWindow(
    windowStart: Date,
    windowEnd: Date,
    hoursUntil: 24 | 1
  ) {
    const upcoming = await db
      .select({
        referenceCode: bookings.referenceCode,
        clientName: bookings.clientName,
        clientEmail: bookings.clientEmail,
        startsAt: bookings.startsAt,
        timezoneIana: bookings.timezoneIana,
        joinUrl: bookings.joinUrl,
        sessionLabel: sessionTypes.label,
        teacherName: profiles.fullName,
      })
      .from(bookings)
      .leftJoin(teachers, eq(bookings.teacherId, teachers.id))
      .leftJoin(profiles, eq(teachers.profileId, profiles.id))
      .leftJoin(sessionTypes, eq(bookings.sessionTypeId, sessionTypes.id))
      .where(
        and(
          inArray(bookings.status, ['confirmed'] as const),
          between(bookings.startsAt, windowStart, windowEnd)
        )
      );

    for (const b of upcoming) {
      try {
        await sendSessionReminder({
          referenceCode: b.referenceCode,
          clientName: b.clientName,
          clientEmail: b.clientEmail,
          teacherName: b.teacherName ?? 'Your VANVITA Teacher',
          sessionLabel: b.sessionLabel ?? 'Session',
          startsAt: b.startsAt,
          timezoneIana: b.timezoneIana,
          joinUrl: b.joinUrl ?? null,
          hoursUntil,
        });
        sent.push(`${hoursUntil}h:${b.referenceCode}`);
      } catch (err) {
        console.error(`[reminders] Failed to send ${hoursUntil}h reminder for ${b.referenceCode}:`, err);
      }
    }
  }

  await sendRemindersForWindow(window24hStart, window24hEnd, 24);
  await sendRemindersForWindow(window1hStart, window1hEnd, 1);

  return NextResponse.json({
    ok: true,
    sent: sent.length,
    sentDetails: sent,
    checkedAt: now.toISOString(),
  });
}
