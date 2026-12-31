/**
 * Unit tests for the slot engine helpers.
 *
 * We test the pure utility functions extracted from src/server/slots/index.ts
 * WITHOUT hitting the database.
 */

import { describe, it, expect } from 'vitest';

// ---- Pure helpers extracted for testing ----

/**
 * Convert a "HH:MM" local-time string on a given UTC day to a UTC timestamp.
 * (Mirrors the corrected implementation in slots/index.ts.)
 */
function localTimeToUtcMs(utcDayStart: Date, localTime: string, iana: string): number {
  const [hh, mm] = localTime.split(':').map(Number);
  const pad = (n: number) => String(n).padStart(2, '0');

  // Get the local calendar date in the target timezone
  const localDateStr = utcDayStart.toLocaleDateString('sv-SE', { timeZone: iana });

  // Naive UTC candidate: treat local HH:MM as UTC on that local date
  const naive = new Date(`${localDateStr}T${pad(hh)}:${pad(mm)}:00.000Z`);

  // What does the IANA timezone display for this naive UTC moment?
  const dtf = new Intl.DateTimeFormat('en-GB', {
    timeZone: iana,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = dtf.formatToParts(naive);
  const shownH = parseInt(parts.find((p) => p.type === 'hour')!.value, 10);
  const shownM = parseInt(parts.find((p) => p.type === 'minute')!.value, 10);

  const targetMs = (hh * 60 + mm) * 60 * 1000;
  const shownMs = ((shownH % 24) * 60 + shownM) * 60 * 1000;
  const correction = targetMs - shownMs;

  return naive.getTime() + correction;
}

/**
 * Generate slot start times within a window, respecting step and duration.
 */
function generateSlots(
  windowStart: number,
  windowEnd: number,
  durationMs: number,
  stepMs: number
): number[] {
  const slots: number[] = [];
  let t = Math.ceil(windowStart / stepMs) * stepMs;
  while (t + durationMs <= windowEnd) {
    slots.push(t);
    t += stepMs;
  }
  return slots;
}

/**
 * Remove slots that overlap with any busy interval.
 * Busy intervals include the buffer after each booking.
 */
function filterBusy(
  slots: number[],
  durationMs: number,
  busy: Array<{ start: number; end: number }>
): number[] {
  return slots.filter((slotStart) => {
    const slotEnd = slotStart + durationMs;
    return !busy.some((b) => slotStart < b.end && slotEnd > b.start);
  });
}

// ---- Tests ----

describe('localTimeToUtcMs', () => {
  it('converts 09:00 UTC to same timestamp (UTC timezone)', () => {
    const day = new Date('2026-06-01T00:00:00Z');
    const ms = localTimeToUtcMs(day, '09:00', 'UTC');
    expect(new Date(ms).toISOString()).toBe('2026-06-01T09:00:00.000Z');
  });

  it('converts 09:00 London time (BST = UTC+1) correctly', () => {
    // In summer, London is BST = UTC+1, so 09:00 local = 08:00 UTC
    const day = new Date('2026-06-01T00:00:00Z');
    const ms = localTimeToUtcMs(day, '09:00', 'Europe/London');
    expect(new Date(ms).toISOString()).toBe('2026-06-01T08:00:00.000Z');
  });

  it('converts 09:00 New York time (EDT = UTC-4) correctly', () => {
    // 2026-06-01T00:00:00Z UTC = 2026-05-31T20:00 NYC, so the LOCAL date in NYC
    // for this UTC midnight is May 31. Therefore 09:00 NYC = 2026-05-31T13:00Z.
    // To target June 1 local in NYC, use a UTC time that's already June 1 locally.
    const day = new Date('2026-06-01T12:00:00Z'); // 08:00 NYC local = June 1 ✓
    const ms = localTimeToUtcMs(day, '09:00', 'America/New_York');
    expect(new Date(ms).toISOString()).toBe('2026-06-01T13:00:00.000Z');
  });

  it('handles DST boundary correctly (clocks go forward)', () => {
    // UK DST starts last Sunday March – 2026-03-29
    // Before 01:00 UTC on 2026-03-29, UK is GMT (UTC+0)
    // After 01:00 UTC on 2026-03-29, UK is BST (UTC+1)
    const winterDay = new Date('2026-03-28T00:00:00Z'); // Saturday before changeover
    const summerDay = new Date('2026-03-30T00:00:00Z'); // Monday after changeover

    const winterMs = localTimeToUtcMs(winterDay, '09:00', 'Europe/London');
    const summerMs = localTimeToUtcMs(summerDay, '09:00', 'Europe/London');

    // Winter: 09:00 local = 09:00 UTC
    expect(new Date(winterMs).getUTCHours()).toBe(9);
    // Summer: 09:00 local = 08:00 UTC
    expect(new Date(summerMs).getUTCHours()).toBe(8);
  });

  it('handles Zurich in winter (CET = UTC+1)', () => {
    const day = new Date('2026-01-15T00:00:00Z');
    const ms = localTimeToUtcMs(day, '10:00', 'Europe/Zurich');
    expect(new Date(ms).toISOString()).toBe('2026-01-15T09:00:00.000Z');
  });

  it('handles Zurich in summer (CEST = UTC+2)', () => {
    const day = new Date('2026-07-15T00:00:00Z');
    const ms = localTimeToUtcMs(day, '10:00', 'Europe/Zurich');
    expect(new Date(ms).toISOString()).toBe('2026-07-15T08:00:00.000Z');
  });
});

describe('generateSlots', () => {
  const HOUR = 60 * 60 * 1000;
  const STEP = 30 * 60 * 1000;
  const DURATION = 25 * 60 * 1000;

  it('generates correct number of slots in a 1-hour window', () => {
    const start = new Date('2026-06-01T09:00:00Z').getTime();
    const end = new Date('2026-06-01T10:00:00Z').getTime();
    const slots = generateSlots(start, end, DURATION, STEP);
    // 09:00 fits (ends 09:25), 09:30 fits (ends 09:55), 10:00 would end 10:25 > 10:00 ✗
    expect(slots.length).toBe(2);
    expect(new Date(slots[0]).toISOString()).toBe('2026-06-01T09:00:00.000Z');
    expect(new Date(slots[1]).toISOString()).toBe('2026-06-01T09:30:00.000Z');
  });

  it('returns empty array when window is too short for one slot', () => {
    const start = new Date('2026-06-01T09:00:00Z').getTime();
    const end = new Date('2026-06-01T09:20:00Z').getTime(); // only 20 mins
    const slots = generateSlots(start, end, DURATION, STEP);
    expect(slots.length).toBe(0);
  });

  it('aligns slot starts to the step grid', () => {
    // Window starts at :15 – should align to :30
    const start = new Date('2026-06-01T09:15:00Z').getTime();
    const end = new Date('2026-06-01T11:00:00Z').getTime();
    const slots = generateSlots(start, end, DURATION, STEP);
    expect(new Date(slots[0]).getUTCMinutes()).toBe(30);
  });
});

describe('filterBusy', () => {
  const DURATION = 25 * 60 * 1000;
  const BUFFER = 10 * 60 * 1000;

  it('removes slots that overlap with an existing booking (including buffer)', () => {
    const base = new Date('2026-06-01T09:00:00Z').getTime();
    // Existing booking: 09:30–09:55, buffer extends to 10:05
    const busy = [{ start: base + 30 * 60 * 1000, end: base + 65 * 60 * 1000 }];
    const slots = [base, base + 30 * 60 * 1000, base + 60 * 60 * 1000];
    const free = filterBusy(slots, DURATION, busy);

    expect(free).not.toContain(base + 30 * 60 * 1000); // 09:30 overlaps
    expect(free).not.toContain(base + 60 * 60 * 1000); // 10:00–10:25 overlaps buffer (10:05)
    expect(free).toContain(base); // 09:00–09:25 is free
  });

  it('keeps slots that end exactly at a busy start', () => {
    const base = new Date('2026-06-01T09:00:00Z').getTime();
    // Busy starts at 09:25
    const busy = [{ start: base + 25 * 60 * 1000, end: base + 60 * 60 * 1000 }];
    const slots = [base]; // 09:00–09:25, ends exactly at busy start
    const free = filterBusy(slots, DURATION, busy);
    expect(free).toContain(base); // slotEnd (09:25) === busyStart (09:25) → no overlap
  });

  it('handles multiple busy intervals', () => {
    const base = new Date('2026-06-01T09:00:00Z').getTime();
    const STEP = 30 * 60 * 1000;
    const busy = [
      { start: base + 30 * 60 * 1000, end: base + 60 * 60 * 1000 }, // 09:30–10:00
      { start: base + 120 * 60 * 1000, end: base + 155 * 60 * 1000 }, // 11:00–11:35
    ];
    const slots = Array.from({ length: 8 }, (_, i) => base + i * STEP);
    const free = filterBusy(slots, DURATION, busy);

    // 09:00 free, 09:30 busy, 10:00 free, 10:30 free, 11:00 busy, 11:30 busy
    expect(free).toContain(base); // 09:00
    expect(free).toContain(base + 60 * 60 * 1000); // 10:00
    expect(free).toContain(base + 90 * 60 * 1000); // 10:30
    expect(free).not.toContain(base + 30 * 60 * 1000); // 09:30
    expect(free).not.toContain(base + 120 * 60 * 1000); // 11:00
  });
});

describe('slot engine – integration-style (pure)', () => {
  it('generates a full day of 30-min slots for London 09:00–17:00 BST', () => {
    const STEP = 30 * 60 * 1000;
    const DURATION = 25 * 60 * 1000;

    // 2026-06-01 is BST (UTC+1), so 09:00 local = 08:00 UTC, 17:00 local = 16:00 UTC
    const day = new Date('2026-06-01T00:00:00Z');

    function localToUtcMs(localTime: string, iana: string) {
      return localTimeToUtcMs(day, localTime, iana);
    }

    const windowStart = localToUtcMs('09:00', 'Europe/London');
    const windowEnd = localToUtcMs('17:00', 'Europe/London');

    const slots = generateSlots(windowStart, windowEnd, DURATION, STEP);

    // 09:00–17:00 = 8 hours = 480 minutes → 16 half-hour slots, each 25-min session fits
    expect(slots.length).toBe(16);

    // All slots should start at UTC 08:xx (09:xx BST)
    const firstHourUtc = new Date(slots[0]).getUTCHours();
    expect(firstHourUtc).toBe(8); // 09:00 BST = 08:00 UTC
  });
});
