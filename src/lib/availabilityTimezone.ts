/** Weekday index used by availability rules: 0 = Monday … 6 = Sunday. */

const WEEKDAY_FROM_SHORT: Record<string, number> = {
  Mon: 0,
  Tue: 1,
  Wed: 2,
  Thu: 3,
  Fri: 4,
  Sat: 5,
  Sun: 6,
};

export interface AvailabilityWindow {
  weekday: number;
  startTime: string;
  endTime: string;
}

function pad(value: number) {
  return String(value).padStart(2, '0');
}

function addDays(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function getBrowserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

const SHORT_TIME_ZONE_NAMES: Record<string, string> = {
  'Asia/Kolkata': 'IST',
  'Asia/Calcutta': 'IST',
};

function readShortTimeZoneName(timeZone: string, locale: string, now: Date) {
  try {
    return (
      new Intl.DateTimeFormat(locale, {
        timeZone,
        timeZoneName: 'short',
        hour: '2-digit',
      })
        .formatToParts(now)
        .find((part) => part.type === 'timeZoneName')?.value ?? ''
    );
  } catch {
    return '';
  }
}

function isOffsetLabel(value: string) {
  return /^(GMT|UTC)([+-]|$)/i.test(value);
}

const LONG_TIME_ZONE_NAMES: Record<string, string> = {
  'Asia/Kolkata': 'India Standard Time',
  'Asia/Calcutta': 'India Standard Time',
};

/** Short display name such as IST, EST, or GMT. */
export function getTimeZoneAbbreviation(timeZone: string, now = new Date()) {
  const mapped = SHORT_TIME_ZONE_NAMES[timeZone];
  if (mapped) return mapped;

  const locales = [
    Intl.DateTimeFormat().resolvedOptions().locale,
    'en-US',
    'en-IN',
    'en-GB',
  ].filter((locale, index, all): locale is string => Boolean(locale) && all.indexOf(locale) === index);

  for (const locale of locales) {
    const short = readShortTimeZoneName(timeZone, locale, now);
    if (short && !isOffsetLabel(short)) return short;
  }

  return readShortTimeZoneName(timeZone, 'en-US', now) || timeZone;
}

function readLongTimeZoneName(timeZone: string, now: Date) {
  try {
    return (
      new Intl.DateTimeFormat('en-US', {
        timeZone,
        timeZoneName: 'long',
        hour: '2-digit',
      })
        .formatToParts(now)
        .find((part) => part.type === 'timeZoneName')?.value ?? ''
    );
  } catch {
    return '';
  }
}

/** Display label such as "IST (India Standard Time)". */
export function getTimeZoneDisplayName(timeZone: string, now = new Date()) {
  const abbr = getTimeZoneAbbreviation(timeZone, now);
  const longName = LONG_TIME_ZONE_NAMES[timeZone] || readLongTimeZoneName(timeZone, now);
  if (abbr && longName && abbr !== longName) return `${abbr} (${longName})`;
  return longName || abbr || timeZone;
}

export function getZonedParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const read = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';

  const hour = read('hour') === '24' ? '00' : read('hour').padStart(2, '0');

  return {
    date: `${read('year')}-${read('month')}-${read('day')}`,
    weekday: WEEKDAY_FROM_SHORT[read('weekday')] ?? 0,
    time: `${hour}:${read('minute').padStart(2, '0')}`,
  };
}

/** Convert a wall-clock time in `timeZone` on `isoDate` to a UTC timestamp. */
export function zonedTimeToUtcMs(isoDate: string, time: string, timeZone: string) {
  const [hh, mm] = time.split(':').map(Number);
  const naive = new Date(`${isoDate}T${pad(hh)}:${pad(mm)}:00.000Z`);
  const shown = getZonedParts(naive, timeZone);
  const targetMs = (hh * 60 + mm) * 60 * 1000;
  const [shownH, shownM] = shown.time.split(':').map(Number);
  const shownMs = (shownH * 60 + shownM) * 60 * 1000;
  let correction = targetMs - shownMs;

  // Midnight/DST edges can land a day off; nudge by a day if the date drifted.
  if (shown.date > isoDate) correction -= 24 * 60 * 60 * 1000;
  if (shown.date < isoDate) correction += 24 * 60 * 60 * 1000;

  return naive.getTime() + correction;
}

function nextDateForWeekday(weekday: number, timeZone: string, now = new Date()) {
  for (let offset = 0; offset < 8; offset += 1) {
    const candidate = new Date(now.getTime() + offset * 24 * 60 * 60 * 1000);
    const parts = getZonedParts(candidate, timeZone);
    if (parts.weekday === weekday) return parts.date;
  }
  return getZonedParts(now, timeZone).date;
}

function nextUtcDateForWeekday(weekday: number, now = new Date()) {
  const current = (now.getUTCDay() + 6) % 7;
  const delta = (weekday - current + 7) % 7;
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + delta));
  return date.toISOString().slice(0, 10);
}

export function utcWindowToLocal(
  window: AvailabilityWindow,
  timeZone: string,
  now = new Date(),
): AvailabilityWindow {
  const utcDate = nextUtcDateForWeekday(window.weekday, now);
  const startMs = Date.parse(`${utcDate}T${window.startTime}:00.000Z`);
  let endMs = Date.parse(`${utcDate}T${window.endTime}:00.000Z`);
  if (endMs <= startMs) endMs += 24 * 60 * 60 * 1000;

  const start = getZonedParts(new Date(startMs), timeZone);
  const end = getZonedParts(new Date(endMs), timeZone);

  return {
    weekday: start.weekday,
    startTime: start.time,
    endTime: end.time,
  };
}

export function localWindowToUtc(
  window: AvailabilityWindow,
  timeZone: string,
  now = new Date(),
): AvailabilityWindow {
  const localDate = nextDateForWeekday(window.weekday, timeZone, now);
  const startMs = zonedTimeToUtcMs(localDate, window.startTime, timeZone);
  let endMs = zonedTimeToUtcMs(localDate, window.endTime, timeZone);
  if (endMs <= startMs) {
    endMs = zonedTimeToUtcMs(addDays(localDate, 1), window.endTime, timeZone);
  }

  const start = new Date(startMs);
  const end = new Date(endMs);

  return {
    weekday: (start.getUTCDay() + 6) % 7,
    startTime: `${pad(start.getUTCHours())}:${pad(start.getUTCMinutes())}`,
    endTime: `${pad(end.getUTCHours())}:${pad(end.getUTCMinutes())}`,
  };
}
