/**
 * Slot engine – computes available booking start times.
 *
 * Key design decisions:
 *  - Everything is in UTC internally, including stored availability windows.
 *  - Times-of-day in availability_rules are stored as UTC "HH:MM" strings.
 *  - We deliberately do not expose which teacher is free at a given slot to
 *    the public – we only reveal available start times.
 */

import { and, between, eq, inArray, isNull } from 'drizzle-orm';
import {
  availabilityExceptions,
  availabilityRules,
  bookings,
  db,
  profiles,
  sessionTypes,
  teachers,
} from '../../db';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SlotResult {
  /** ISO 8601 UTC string */
  startsAt: string;
  /** ISO 8601 UTC string */
  endsAt: string;
  /** Formatted in the visitor's timezone for display */
  localLabel?: string;
}

// ---------------------------------------------------------------------------
// Config (move to DB / env if needed later)
// ---------------------------------------------------------------------------
const MIN_NOTICE_HOURS = 0;
const MAX_DAYS_AHEAD = 90;
const SLOT_STEP_MINUTES = 30; // granularity of slot generation

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

const SESSION_DURATION_FALLBACK_MINUTES: Record<string, number> = {
  'free-intro': 20,
  consultation: 45,
  'herway-pilot': 30,
};

function getStaticFallbackSlots(
  sessionTypeId: string,
  rangeStart: Date,
  rangeEnd: Date
): SlotResult[] {
  const durationMinutes = SESSION_DURATION_FALLBACK_MINUTES[sessionTypeId] ?? 20;
  const durationMs = durationMinutes * 60 * 1000;
  const stepMs = SLOT_STEP_MINUTES * 60 * 1000;
  const results: SlotResult[] = [];

  const cursor = new Date(rangeStart);
  cursor.setUTCHours(0, 0, 0, 0);

  while (cursor <= rangeEnd) {
    // Provide broad daily UTC windows covering Europe morning through US evening (06:30–19:30 UTC)
    const windowStart = cursor.getTime() + 6.5 * 60 * 60 * 1000;
    const windowEnd = cursor.getTime() + 19.5 * 60 * 60 * 1000;
    for (
      let slotStart = Math.max(windowStart, rangeStart.getTime());
      slotStart + durationMs <= Math.min(windowEnd, rangeEnd.getTime());
      slotStart += stepMs
    ) {
      results.push({
        startsAt: new Date(slotStart).toISOString(),
        endsAt: new Date(slotStart + durationMs).toISOString(),
      });
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return results;
}

/**
 * Returns available start times for the given session type across all active
 * teachers.  Optionally pre-filter to a preferred teacher.
 *
 * @param sessionTypeId   e.g. 'free-intro'
 * @param rangeStartUtc   ISO string – start of window to search
 * @param rangeEndUtc     ISO string – end of window to search
 * @param preferredTeacherSlug  optional soft preference
 */
export async function getAvailableSlots(
  sessionTypeId: string,
  rangeStartUtc: string,
  rangeEndUtc: string,
  preferredTeacherSlug?: string
): Promise<SlotResult[]> {
  const now = new Date();
  const minStart = new Date(now.getTime() + MIN_NOTICE_HOURS * 60 * 60 * 1000);
  const maxEnd = new Date(now.getTime() + MAX_DAYS_AHEAD * 24 * 60 * 60 * 1000);

  const rangeStart = new Date(
    Math.max(new Date(rangeStartUtc).getTime(), minStart.getTime())
  );
  const rangeEnd = new Date(
    Math.min(new Date(rangeEndUtc).getTime(), maxEnd.getTime())
  );

  if (rangeStart >= rangeEnd) return [];

  if (!process.env.DATABASE_URL) {
    return getStaticFallbackSlots(sessionTypeId, rangeStart, rangeEnd);
  }

  // Get session type config
  const [sessionType] = await db
    .select()
    .from(sessionTypes)
    .where(eq(sessionTypes.id, sessionTypeId as 'free-intro'))
    .limit(1);

  if (!sessionType) return [];
  const durationMs = sessionType.durationMinutes * 60 * 1000;
  const bufferMs = sessionType.bufferMinutes * 60 * 1000;
  const slotMs = SLOT_STEP_MINUTES * 60 * 1000;

  const bookableTeachers = await db
    .select({ id: teachers.id, slug: teachers.slug })
    .from(teachers)
    .innerJoin(profiles, eq(teachers.profileId, profiles.id))
    .where(
      and(
        eq(teachers.isPublic, true),
        eq(profiles.status, 'active'),
        isNull(profiles.deletedAt),
      ),
    );

  const allTeachers = preferredTeacherSlug
    ? bookableTeachers.filter((t) => t.slug === preferredTeacherSlug)
    : bookableTeachers;

  if (allTeachers.length === 0) return [];

  const teacherIds = allTeachers.map((t) => t.id);

  // Load availability rules for all teachers
  const rules = await db
    .select()
    .from(availabilityRules)
    .where(inArray(availabilityRules.teacherId, teacherIds));

  // Load exceptions in the date range
  const startDate = rangeStart.toISOString().slice(0, 10);
  const endDate = rangeEnd.toISOString().slice(0, 10);

  const exceptions = await db
    .select()
    .from(availabilityExceptions)
    .where(
      and(
        inArray(availabilityExceptions.teacherId, teacherIds),
        between(availabilityExceptions.date, startDate, endDate)
      )
    );

  // Load confirmed bookings in the range
  const confirmedBookings = await db
    .select({ teacherId: bookings.teacherId, startsAt: bookings.startsAt, endsAt: bookings.endsAt })
    .from(bookings)
    .where(
      and(
        inArray(bookings.teacherId, teacherIds),
        inArray(bookings.status, ['confirmed', 'pending'] as const),
        between(bookings.startsAt, rangeStart, rangeEnd)
      )
    );

  // Build a map: teacherId → busy intervals [{start, end}]
  const busyByTeacher = new Map<string, Array<{ start: number; end: number }>>();
  for (const b of confirmedBookings) {
    const list = busyByTeacher.get(b.teacherId) ?? [];
    list.push({
      start: new Date(b.startsAt).getTime(),
      end: new Date(b.endsAt).getTime() + bufferMs,
    });
    busyByTeacher.set(b.teacherId, list);
  }

  // For each teacher, generate their free windows
  const freeWindowsByTeacher = new Map<string, Array<{ start: number; end: number }>>();

  for (const teacher of allTeachers) {
    const teacherRules = rules.filter((r) => r.teacherId === teacher.id);
    const teacherExcs = exceptions.filter((e) => e.teacherId === teacher.id);
    const busy = busyByTeacher.get(teacher.id) ?? [];

    const windows: Array<{ start: number; end: number }> = [];

    // Iterate day by day over the range
    const cursor = new Date(rangeStart);
    cursor.setUTCHours(0, 0, 0, 0);

    while (cursor <= rangeEnd) {
      const dateStr = cursor.toISOString().slice(0, 10);

      // Check for full-day block
      const fullDayBlock = teacherExcs.find(
        (e) => e.date === dateStr && e.kind === 'blocked' && !e.startTime
      );
      if (fullDayBlock) {
        cursor.setUTCDate(cursor.getUTCDate() + 1);
        continue;
      }

      // ISO weekday 0=Mon…6=Sun, stored in UTC
      const weekday = (cursor.getUTCDay() + 6) % 7;

      const dayRules = teacherRules.filter((r) => r.weekday === weekday);
      const dayExtras = teacherExcs.filter(
        (e) => e.date === dateStr && e.kind === 'extra' && e.startTime
      );

      const dayWindows = [...dayRules, ...dayExtras].map((r) => utcWindowOnDay(cursor, r.startTime!, r.endTime!));

      // Subtract partial-day blocks
      const partialBlocks = teacherExcs.filter(
        (e) => e.date === dateStr && e.kind === 'blocked' && e.startTime
      );

      for (let w of dayWindows) {
        for (const block of partialBlocks) {
          const blockWindow = utcWindowOnDay(cursor, block.startTime!, block.endTime!);
          const bs = blockWindow.start;
          const be = blockWindow.end;
          // Skip blocks that don't overlap
          if (be <= w.start || bs >= w.end) continue;
          // Split window
          if (bs > w.start) windows.push({ start: w.start, end: bs });
          if (be < w.end) w = { start: be, end: w.end };
          else w = { start: w.end, end: w.end }; // empty
        }
        if (w.start < w.end) windows.push(w);
      }

      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    freeWindowsByTeacher.set(teacher.id, windows);
  }

  // Union all teacher windows → deduplicated start times
  const availableStartsMs = new Set<number>();

  for (const [teacherId, windows] of freeWindowsByTeacher) {
    const busy = busyByTeacher.get(teacherId) ?? [];
    for (const window of windows) {
      // Align start to slot grid
      let slotStart = Math.ceil(window.start / slotMs) * slotMs;
      while (slotStart + durationMs <= window.end) {
        const isTeacherFree = !busy.some(
          (b) => slotStart < b.end && slotStart + durationMs > b.start
        );
        const inRange =
          slotStart >= rangeStart.getTime() && slotStart + durationMs <= rangeEnd.getTime();
        if (isTeacherFree && inRange) availableStartsMs.add(slotStart);
        slotStart += slotMs;
      }
    }
  }

  // Sort and return
  return Array.from(availableStartsMs)
    .sort((a, b) => a - b)
    .map((ms) => ({
      startsAt: new Date(ms).toISOString(),
      endsAt: new Date(ms + durationMs).toISOString(),
    }));
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function utcTimeOnDay(utcDayStart: Date, time: string, addDay = false): number {
  const [hh, mm] = time.split(':').map(Number);
  return Date.UTC(
    utcDayStart.getUTCFullYear(),
    utcDayStart.getUTCMonth(),
    utcDayStart.getUTCDate() + (addDay ? 1 : 0),
    hh,
    mm,
  );
}

/** Stored availability times are UTC. Overnight windows wrap past midnight. */
function utcWindowOnDay(utcDayStart: Date, startTime: string, endTime: string) {
  const start = utcTimeOnDay(utcDayStart, startTime);
  let end = utcTimeOnDay(utcDayStart, endTime);
  if (end <= start) end = utcTimeOnDay(utcDayStart, endTime, true);
  return { start, end };
}

/**
 * Find an available teacher for a given slot (called during booking).
 * Returns the teacher ID with fewest confirmed bookings this week (load balancing)
 * or the preferred teacher if free.
 */
export async function findAvailableTeacher(
  slotStartUtc: Date,
  slotEndUtc: Date,
  preferredTeacherSlug?: string,
  sessionTypeId = 'free-intro',
): Promise<string | null> {
  const rangeStart = new Date(slotStartUtc.getTime() - 60 * 1000).toISOString();
  const rangeEnd = new Date(slotEndUtc.getTime() + 60 * 1000).toISOString();
  const wantedStart = slotStartUtc.toISOString();

  const bookableTeachers = await db
    .select({ id: teachers.id, slug: teachers.slug })
    .from(teachers)
    .innerJoin(profiles, eq(teachers.profileId, profiles.id))
    .where(
      and(
        eq(teachers.isPublic, true),
        eq(profiles.status, 'active'),
        isNull(profiles.deletedAt),
      ),
    );

  const candidates = preferredTeacherSlug
    ? bookableTeachers.filter((teacher) => teacher.slug === preferredTeacherSlug)
    : bookableTeachers;

  const freeTeachers: Array<{ id: string; slug: string }> = [];
  for (const teacher of candidates) {
    const slots = await getAvailableSlots(sessionTypeId, rangeStart, rangeEnd, teacher.slug);
    if (slots.some((slot) => slot.startsAt === wantedStart)) {
      freeTeachers.push(teacher);
    }
  }

  if (freeTeachers.length === 0) return null;
  if (preferredTeacherSlug) return freeTeachers[0].id;

  const weekStart = new Date(slotStartUtc);
  weekStart.setUTCDate(weekStart.getUTCDate() - weekStart.getUTCDay());
  weekStart.setUTCHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);

  const countsByTeacher = await db
    .select({ teacherId: bookings.teacherId })
    .from(bookings)
    .where(
      and(
        inArray(bookings.status, ['confirmed'] as const),
        between(bookings.startsAt, weekStart, weekEnd),
      ),
    );

  const countMap = new Map<string, number>();
  for (const { teacherId } of countsByTeacher) {
    countMap.set(teacherId, (countMap.get(teacherId) ?? 0) + 1);
  }

  let minCount = Infinity;
  let chosen: string | null = null;
  for (const teacher of freeTeachers) {
    const count = countMap.get(teacher.id) ?? 0;
    if (count < minCount) {
      minCount = count;
      chosen = teacher.id;
    }
  }

  return chosen;
}
